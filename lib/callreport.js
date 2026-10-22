// Motor do relatório diário de ligações.
//
// Puro no mesmo sentido de lib/analysis.js: sem DOM, sem idioma, sem requisição.
// Recebe as ligações já normalizadas por lib/ghlcalls.js e devolve números e
// CÓDIGOS. Quem veste com texto é a tela (três idiomas) ou o WhatsApp (sempre
// português). Um motor só, para a tela e a mensagem nunca discordarem.
//
// As referências abaixo não são palpite: saíram da análise do ano de 2026
// (36.039 ligações, jan–out), documentada em
// claude/ghl-analise-ano-2026-ligacoes-leads.md.

export const CALL_RULES = {
  // Conversa = ligação completada com 1 minuto ou mais. É a definição usada em
  // toda a análise do ano; mudar aqui muda a tela e a mensagem juntas.
  talkMinSec: 60,
  // Abaixo disso é quase sempre caixa postal ou desligada na hora.
  shortMaxSec: 10,
  // Ação 2 da análise do ano: passar de 6 tentativas não traz retorno; dali em
  // diante o caminho é WhatsApp ou SMS.
  maxAttempts: 6,
  // Janela de discagem observada: praticamente nada antes das 8h ou depois das 19h.
  dayStartHour: 8,
  dayEndHour: 19,
  // Faixa em que a taxa de conversa fica entre 10% e 14%.
  coreStartHour: 10,
  coreEndHour: 18,

  // Referências do ano, em fração.
  talkRateRef: 0.14, // outubro/2026
  talkRateFloor: 0.08, // pior patamar do segundo semestre
  callsPerDayRef: 124, // 36.039 ligações em ~290 dias úteis

  // Limites de alerta.
  talkRateWarn: 0.1,
  talkRateBad: 0.07,
  shortShareWarn: 0.35,
  volumeLowRatio: 0.6,
  agentMinCalls: 15,
  agentGapWarn: 0.08,
};

const rnd = (n, d = 1) => (n == null || !Number.isFinite(n) ? null : Math.round(n * 10 ** d) / 10 ** d);
const safeDiv = (a, b) => (b ? a / b : null);

/**
 * @param {Array} calls  saída de fetchDayCalls().calls
 * @param {Object} opts  { dateKey, weekday, agents, truncated, rules }
 * @returns relatório puro
 */
export function buildCallReport(calls, opts = {}) {
  const R = { ...CALL_RULES, ...(opts.rules || {}) };
  const list = Array.isArray(calls) ? calls : [];
  const agents = opts.agents || {};
  const weekday = opts.weekday; // 0 = domingo
  const isWeekend = weekday === 0 || weekday === 6;

  const isTalk = (c) => c.seconds != null && c.seconds >= R.talkMinSec;
  const isShort = (c) => c.seconds != null && c.seconds <= R.shortMaxSec;
  const hasDuration = list.some((c) => c.seconds != null);

  const totals = {
    calls: list.length,
    outbound: list.filter((c) => c.direction === 'outbound').length,
    inbound: list.filter((c) => c.direction === 'inbound').length,
    talks: list.filter(isTalk).length,
    short: list.filter(isShort).length,
    noDuration: list.filter((c) => c.seconds == null).length,
    contacts: new Set(list.map((c) => c.contactId).filter(Boolean)).size,
    talkSeconds: list.reduce((s, c) => s + (isTalk(c) ? c.seconds : 0), 0),
  };
  // Sem nenhuma duração na carga, estes números não existem — e `null` é a
  // única resposta honesta. Devolver 0 faria um dia inteiro de ligações
  // aparecer como "0% de conversa", que é afirmação, não ausência de medida.
  totals.talkRate = hasDuration ? safeDiv(totals.talks, totals.calls) : null;
  totals.talkHours = hasDuration ? rnd(totals.talkSeconds / 3600, 1) : null;
  totals.shortShare = hasDuration ? safeDiv(totals.short, totals.calls) : null;
  totals.avgTalkSec = totals.talks ? Math.round(totals.talkSeconds / totals.talks) : null;
  totals.callsPerContact = rnd(safeDiv(totals.calls, totals.contacts), 1);

  // ---------- por atendente ----------
  const byAgentMap = new Map();
  for (const c of list) {
    const id = c.userId || '';
    if (!byAgentMap.has(id)) byAgentMap.set(id, { userId: id || null, name: agents[id] || null, calls: 0, talks: 0, talkSeconds: 0, contacts: new Set() });
    const a = byAgentMap.get(id);
    a.calls += 1;
    if (isTalk(c)) {
      a.talks += 1;
      a.talkSeconds += c.seconds;
    }
    if (c.contactId) a.contacts.add(c.contactId);
  }
  const byAgent = [...byAgentMap.values()]
    .map((a) => ({
      userId: a.userId,
      name: a.name,
      calls: a.calls,
      talks: a.talks,
      talkRate: hasDuration ? safeDiv(a.talks, a.calls) : null,
      talkSeconds: a.talkSeconds,
      talkHours: hasDuration ? rnd(a.talkSeconds / 3600, 1) : null,
      contacts: a.contacts.size,
    }))
    .sort((x, y) => y.calls - x.calls);

  // ---------- por hora (hora local) ----------
  const byHour = [];
  for (let h = 0; h < 24; h += 1) {
    const inH = list.filter((c) => c.hour === h);
    if (!inH.length) continue;
    const t = inH.filter(isTalk).length;
    byHour.push({ hour: h, calls: inH.length, talks: t, talkRate: hasDuration ? safeDiv(t, inH.length) : null });
  }

  // ---------- tentativas por contato ----------
  const perContact = new Map();
  for (const c of list) {
    if (!c.contactId) continue;
    perContact.set(c.contactId, (perContact.get(c.contactId) || 0) + 1);
  }
  const over = [...perContact.entries()].filter(([, n]) => n > R.maxAttempts);
  const attempts = {
    maxAttempts: R.maxAttempts,
    overContacts: over.length,
    overCalls: over.reduce((s, [, n]) => s + n, 0),
    worst: over.sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ contactId: id, calls: n })),
  };

  // ---------- sinais ----------
  const signals = [];
  const push = (key, level, value, args) => signals.push({ key, level, value, args: args || {} });

  if (!totals.calls) {
    push('no_calls', isWeekend ? 'ok' : 'bad', 0, { weekend: isWeekend });
  } else {
    if (!hasDuration) {
      // Sem duração não existe "conversa". Dizer isso é melhor que inventar 0%.
      push('no_duration', 'warn', totals.noDuration, { of: totals.calls });
    } else {
      const lvl = totals.talkRate < R.talkRateBad ? 'bad' : totals.talkRate < R.talkRateWarn ? 'warn' : 'ok';
      push('talk_rate', lvl, rnd(totals.talkRate * 100, 1), {
        ref: rnd(R.talkRateRef * 100, 1),
        delta: rnd((totals.talkRate - R.talkRateRef) * 100, 1),
        talks: totals.talks,
      });
      if (totals.shortShare != null && totals.shortShare >= R.shortShareWarn) {
        push('short_share', 'warn', rnd(totals.shortShare * 100, 0), { count: totals.short });
      }
    }

    const volRatio = safeDiv(totals.calls, R.callsPerDayRef);
    if (!isWeekend && volRatio != null && volRatio < R.volumeLowRatio) {
      push('volume_low', 'warn', totals.calls, { ref: R.callsPerDayRef, ratio: rnd(volRatio * 100, 0) });
    }

    if (attempts.overContacts) {
      push('over_attempts', 'warn', attempts.overContacts, { max: R.maxAttempts, calls: attempts.overCalls });
    }

    const off = list.filter((c) => c.hour < R.dayStartHour || c.hour >= R.dayEndHour).length;
    if (off) push('off_hours', 'ok', off, { start: R.dayStartHour, end: R.dayEndHour });

    if (isWeekend && totals.calls) push('weekend', 'ok', totals.calls, {});

    // A hora que mais converte está sendo discada? Foi o achado do pico das
    // 14h: melhor taxa, quase nenhuma discagem.
    const eligible = byHour.filter((h) => h.calls >= 5 && h.talkRate != null);
    if (eligible.length >= 3) {
      const best = eligible.slice().sort((a, b) => b.talkRate - a.talkRate)[0];
      const share = safeDiv(best.calls, totals.calls);
      if (share != null && share < 0.1) {
        push('peak_idle', 'warn', best.hour, { rate: rnd(best.talkRate * 100, 0), share: rnd(share * 100, 0), calls: best.calls });
      }
    }

    // Diferença entre atendentes, só com volume que sustente a comparação.
    const cmp = byAgent.filter((a) => a.userId && a.calls >= R.agentMinCalls && a.talkRate != null);
    if (cmp.length >= 2 && hasDuration) {
      const top = cmp.slice().sort((a, b) => b.talkRate - a.talkRate)[0];
      const bot = cmp.slice().sort((a, b) => a.talkRate - b.talkRate)[0];
      const gap = top.talkRate - bot.talkRate;
      if (gap >= R.agentGapWarn) {
        push('agent_gap', 'warn', rnd(gap * 100, 0), {
          top: top.name || top.userId,
          topRate: rnd(top.talkRate * 100, 0),
          bottom: bot.name || bot.userId,
          bottomRate: rnd(bot.talkRate * 100, 0),
        });
      }
    }

    const core = list.filter((c) => c.hour >= R.coreStartHour && c.hour < R.coreEndHour).length;
    const coreShare = safeDiv(core, totals.calls);
    if (coreShare != null && coreShare < 0.5 && !isWeekend) {
      push('core_window_low', 'warn', rnd(coreShare * 100, 0), { start: R.coreStartHour, end: R.coreEndHour });
    }
  }

  const bad = signals.filter((s) => s.level === 'bad');
  const warn = signals.filter((s) => s.level === 'warn');
  const verdict = bad.length
    ? { level: 'bad', bad: bad.map((s) => s.key), warn: warn.map((s) => s.key) }
    : warn.length
      ? { level: 'warn', bad: [], warn: warn.map((s) => s.key) }
      : { level: 'ok', bad: [], warn: [] };

  return {
    date: opts.dateKey || null,
    tz: opts.tz || null,
    weekday: weekday == null ? null : weekday,
    weekend: isWeekend,
    partial: Boolean(opts.partial),
    truncated: Boolean(opts.truncated),
    hasDuration,
    totals,
    byAgent,
    byHour,
    attempts,
    signals,
    verdict,
    rules: { talkMinSec: R.talkMinSec, maxAttempts: R.maxAttempts, talkRateRef: R.talkRateRef, callsPerDayRef: R.callsPerDayRef },
  };
}

// ---------- texto para o WhatsApp (sempre português) ----------

const int = (n) => (n == null ? '—' : Math.round(Number(n)).toLocaleString('pt-BR'));
const one = (n) => (n == null ? '—' : Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 1 }));
const hhmm = (h) => String(h).padStart(2, '0') + 'h';

function dayLabel(dateKey) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey || '');
  return m ? `${m[3]}/${m[2]}` : dateKey || '';
}

export function signalText(s) {
  const a = s.args || {};
  switch (s.key) {
    case 'no_calls':
      return a.weekend ? 'nenhuma ligação (fim de semana)' : 'nenhuma ligação no dia';
    case 'no_duration':
      return `${int(s.value)} de ${int(a.of)} ligações vieram sem duração — não dá para separar conversa de tentativa`;
    case 'talk_rate': {
      const d = a.delta;
      const cmp = d == null ? '' : d >= 0 ? ` (${one(Math.abs(d))} p.p. acima da referência)` : ` (${one(Math.abs(d))} p.p. abaixo da referência)`;
      return `taxa de conversa ${one(s.value)}%${cmp}`;
    }
    case 'short_share':
      return `${int(s.value)}% das ligações duraram 10 segundos ou menos (${int(a.count)})`;
    case 'volume_low':
      return `só ${int(s.value)} ligações — ${int(a.ratio)}% do dia típico (${int(a.ref)})`;
    case 'over_attempts':
      return `${int(s.value)} contatos passaram de ${int(a.max)} tentativas (${int(a.calls)} ligações)`;
    case 'off_hours':
      return `${int(s.value)} ligações fora do horário de ${hhmm(a.start)} às ${hhmm(a.end)}`;
    case 'weekend':
      return `${int(s.value)} ligações em fim de semana`;
    case 'peak_idle':
      return `${hhmm(s.value)} converte ${int(a.rate)}% mas levou só ${int(a.share)}% das discagens`;
    case 'agent_gap':
      return `${a.top} converte ${int(a.topRate)}% e ${a.bottom} ${int(a.bottomRate)}%`;
    case 'core_window_low':
      return `só ${int(s.value)}% das ligações entre ${hhmm(a.start)} e ${hhmm(a.end)}`;
    default:
      return s.key;
  }
}

const DOT = { ok: '🟢', warn: '🟡', bad: '🔴' };

export function callDigestText(rep) {
  const t = rep.totals;
  const head = `*Ligações · ${dayLabel(rep.date)}*${rep.partial ? ' (dia em andamento)' : ''}`;
  if (!t.calls) {
    return `${head}\n\n${DOT[rep.verdict.level] || '🟡'} nenhuma ligação registrada.`;
  }
  const lines = [head, ''];
  lines.push(`${DOT[rep.verdict.level] || '🟡'} ${int(t.calls)} ligações · ${int(t.contacts)} contatos`);
  if (rep.hasDuration) {
    lines.push(`${int(t.talks)} conversas (${one((t.talkRate || 0) * 100)}%) · ${one(t.talkHours)} h ao telefone`);
  }
  const named = rep.byAgent.filter((a) => a.userId).slice(0, 3);
  if (named.length) {
    lines.push('');
    for (const a of named) {
      const rate = a.talkRate == null ? '' : ` · ${one(a.talkRate * 100)}%`;
      lines.push(`• ${a.name || a.userId}: ${int(a.calls)} lig., ${int(a.talks)} conversas${rate}`);
    }
  }
  const notable = rep.signals.filter((s) => s.level !== 'ok').slice(0, 3);
  if (notable.length) {
    lines.push('');
    for (const s of notable) lines.push(`• ${signalText(s)}`);
  }
  if (rep.truncated) {
    lines.push('', '⚠️ a consulta não terminou de paginar — os números são um piso.');
  }
  return lines.join('\n');
}
