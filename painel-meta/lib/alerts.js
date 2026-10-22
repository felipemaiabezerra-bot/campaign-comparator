// Resumo diário das campanhas ativas, em português, pronto para o WhatsApp.
//
// Roda no servidor, usa o MESMO motor da aba Análise (lib/analysis.js). Se um
// dia as regras mudarem, mudam nos dois lugares ao mesmo tempo — foi para isso
// que o motor saiu de dentro da tela.

import { runQuery } from './meta.js';
import { buildAnalysis, num, leadsOf, todayISO } from './analysis.js';

const PERIOD = process.env.ALERT_PERIOD || 'last_14d';
const MAX_CAMPAIGNS = Number(process.env.ALERT_MAX_CAMPAIGNS || 3);

function money(n) {
  if (n == null) return '—';
  return 'US$ ' + Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function money0(n) {
  if (n == null) return '—';
  return 'US$ ' + Math.round(Number(n)).toLocaleString('pt-BR');
}
function int(n) { return n == null ? '—' : Math.round(Number(n)).toLocaleString('pt-BR'); }
function pct(n) { return (n > 0 ? '+' : '') + Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 0 }) + '%'; }
function dt(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? `${m[3]}/${m[2]}` : iso || ''; }

const BLOCKER = {
  learning: 'conjunto ainda em aprendizagem',
  trend: 'custo por lead subindo',
  target: 'custo por lead acima da meta',
  underspend: 'não gasta o orçamento atual',
  frequency: 'público saturado',
};

// Só os sinais que não estão bem entram na mensagem. Ninguém quer ler no
// WhatsApp que está tudo certo, item por item.
function signalLine(s) {
  const a = s.args || {};
  switch (s.key) {
    case 'learn':
      return s.value === 'stuck'
        ? `aprendizagem travada em ${(a.sets || []).join(', ')}`
        : `${(a.sets || []).join(', ')} ainda em aprendizagem`;
    case 'vol': return `só ${int(s.value)} leads na semana (a Meta pede 50)`;
    case 'trend': return `custo por lead ${pct(s.value)} (${money(a.before)} → ${money(a.after)})`;
    case 'freq': return `frequência ${Number(s.value).toFixed(2).replace('.', ',')} — público repetindo`;
    case 'ctr': return `CTR ${pct(a.delta)} contra a semana anterior`;
    case 'dry': return `${int(a.count)} de ${int(a.total)} dias sem lead (${money0(s.value)})`;
    case 'budget': return `gasta ${money0(a.perDay)}/dia de ${money0(a.budget)} — não está limitada por verba`;
    case 'target': return `${money(s.value)} por lead, ${pct(a.delta)} da meta`;
    case 'waste': return `${a.item.name} a ${money(a.item.cpl)}/lead (${pct(a.item.over)}) — ${money0(s.value)} mal gastos`;
    default: return s.key;
  }
}

function actionLine(x) {
  switch (x.code) {
    case 'reactivate': return 'reativar a campanha ou olhar outra';
    case 'unstick': return 'tirar os conjuntos da aprendizagem travada (juntar conjuntos ou ampliar o público)';
    case 'dont_touch': return 'não mexer em segmentação, criativo nem orçamento acima de 20%';
    case 'new_creative_trend': return `preparar criativo novo (custo por lead ${pct(x.pct)})`;
    case 'new_creative_freq': return 'trocar o criativo ou ampliar a segmentação';
    case 'pause_ad': return `pausar ${x.item.name} (${money(x.item.cpl)}/lead) — sobraria ${money0(x.item.save)}`;
    case 'exclude_state': return `avaliar excluir ${x.item.name} (${money(x.item.cpl)}/lead)`;
    case 'raise_budget': return `subir orçamento ${money0(x.from)} → ${money0(x.to)} e reavaliar em ${dt(x.on)}`;
    case 'hold_budget': return `segurar o orçamento: ${x.blockers.map((b) => BLOCKER[b] || b).join(', ')}`;
    default: return 'nada a corrigir';
  }
}

const MARK = { bad: '🔴', warn: '🟡', ok: '🟢', off: '⚪' };
const WORD = { bad: 'precisa de ação', warn: 'atenção', ok: 'tudo certo', off: 'pausada' };

async function campaignsWithSpend() {
  const rows = await runQuery({
    level: 'campaign',
    date_preset: PERIOD,
    fields: ['id', 'name', 'effective_status', 'amount_spent', 'results', 'cost_per_result'],
  });
  return rows
    .filter((r) => r.id && r.effective_status === 'ACTIVE' && (num(r.amount_spent) || 0) > 0)
    .map((r) => ({ id: String(r.id), name: r.name || r.id, spend: num(r.amount_spent) || 0, leads: leadsOf(r) }))
    .sort((a, b) => b.spend - a.spend)
    .slice(0, MAX_CAMPAIGNS);
}

async function analyseCampaign(id) {
  const base = { date_preset: PERIOD };
  const [totals, daily, adsets, ads, places, learn] = await Promise.all([
    runQuery({ ...base, level: 'campaign', object_ids: [id], fields: ['id', 'name', 'effective_status', 'daily_budget', 'amount_spent', 'impressions', 'reach', 'frequency', 'clicks', 'ctr', 'cpm', 'results', 'cost_per_result'] }),
    runQuery({ ...base, level: 'campaign', object_ids: [id], time_increment: '1', fields: ['amount_spent', 'impressions', 'clicks', 'results', 'cost_per_result'] }),
    runQuery({ ...base, level: 'adset', filtering: [{ field: 'campaign.id', operator: 'IN', value: [id] }], breakdowns: ['region'], fields: ['id', 'name', 'effective_status', 'amount_spent', 'impressions', 'clicks', 'results', 'cost_per_result'] }),
    runQuery({ ...base, level: 'ad', filtering: [{ field: 'campaign.id', operator: 'IN', value: [id] }], fields: ['id', 'name', 'effective_status', 'amount_spent', 'results', 'cost_per_result'] }),
    runQuery({ ...base, level: 'campaign', object_ids: [id], breakdowns: ['publisher_platform', 'platform_position'], fields: ['amount_spent', 'impressions', 'clicks', 'results', 'cost_per_result'] }),
    runQuery({ ...base, level: 'adset', filtering: [{ field: 'campaign.id', operator: 'IN', value: [id] }], fields: ['id', 'name', 'effective_status', 'amount_spent', 'results', 'cost_per_result', 'learning_stage_info'] }).catch(() => []),
  ]);
  const target = num(process.env.ALERT_TARGET_CPL) || null;
  return buildAnalysis({ totals, daily, adsets, ads, places, learn }, { target, today: todayISO() });
}

function shortName(s) {
  return String(s || '').replace(/^Teste\s*[—-]\s*/i, '').replace(/\s*-\s*Exclusao$/i, '');
}

/**
 * Monta o resumo. `onlyIfNews: true` devolve null quando está tudo verde —
 * serve para não gastar a atenção de alguém com "nada mudou".
 */
export async function buildDigest(opts = {}) {
  const list = await campaignsWithSpend();
  if (!list.length) return { text: null, campaigns: [], reason: 'nenhuma campanha ativa com gasto' };

  const results = [];
  for (const c of list) {
    try {
      results.push({ camp: c, an: await analyseCampaign(c.id) });
    } catch (err) {
      results.push({ camp: c, error: err });
    }
  }

  const worst = results.reduce((lvl, r) => {
    const l = r.an ? r.an.verdict.level : 'ok';
    return l === 'bad' || lvl === 'bad' ? 'bad' : l === 'warn' || lvl === 'warn' ? 'warn' : lvl;
  }, 'ok');

  if (opts.onlyIfNews && worst === 'ok') {
    return { text: null, campaigns: results.map((r) => r.camp.name), reason: 'tudo verde' };
  }

  const L = [];
  L.push(`*Campanhas · ${dt(todayISO())}*`);
  for (const r of results) {
    if (r.error) { L.push(`⚪ ${shortName(r.camp.name)} — não deu para ler (${r.error.code || 'erro'})`); continue; }
    const a = r.an;
    L.push('');
    L.push(`${MARK[a.verdict.level]} *${shortName(r.camp.name)}* — ${WORD[a.verdict.level]}`);
    L.push(`${money0(a.spend)} · ${int(a.leads)} leads · ${money(a.cpl)}/lead`);
    const problems = a.signals.filter((s) => s.level !== 'ok');
    problems.slice(0, 3).forEach((s) => L.push(`• ${signalLine(s)}`));
    const act = a.actions[0];
    if (act) L.push(`→ ${actionLine(act)}`);
  }
  return { text: L.join('\n'), campaigns: results.map((r) => r.camp.name), level: worst, results };
}
