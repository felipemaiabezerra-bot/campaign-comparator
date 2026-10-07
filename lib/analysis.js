// Motor de diagnóstico de campanha.
//
// É puro: não toca no DOM, não sabe de idioma, não faz requisição. Recebe as
// linhas que a Graph API devolveu e responde com códigos e números. Quem chama
// decide como escrever isso — a tela escreve em três idiomas, o resumo do
// WhatsApp escreve em português.
//
// Existe um motivo para isso estar separado: a tela e o alerta precisam chegar
// à MESMA conclusão. Se as regras vivessem em dois lugares, um dia divergiriam
// e o painel diria uma coisa e o WhatsApp outra.

// ---------- leitura dos números que a Meta devolve ----------

// A Meta devolve valores já formatados ("US$ 64,49 USD", "3,30%"). Aqui viram número.
export function num(s) {
  if (s == null) return null;
  if (typeof s === 'number') return s;
  s = String(s);
  const m = s.match(/-?\d[\d.,]*/);
  if (!m) return null;
  let t = m[0];
  const hasC = t.includes(','), hasD = t.includes('.');
  if (hasC && hasD) {
    if (t.lastIndexOf(',') > t.lastIndexOf('.')) t = t.replace(/\./g, '').replace(',', '.');
    else t = t.replace(/,/g, '');
  } else if (hasC) {
    const tail = t.split(',').pop();
    t = (tail.length === 3 && t.split(',').length > 1 && t.split(',')[0].length <= 3 && !/^\d{1,3},\d{3}$/.test(t))
      ? t.replace(/,/g, '') : t.replace(/,/g, '.');
    if (/^\d{1,3},\d{3}$/.test(m[0]) && !/[.]/.test(m[0]) && s.includes('%') === false && !/US\$|R\$|\$/.test(s)) t = m[0].replace(',', '');
  }
  const n = parseFloat(t);
  return isNaN(n) ? null : n;
}

export function leadsOf(x) {
  const r = x && x.results;
  if (!r) return 0;
  if (Array.isArray(r.values) && r.values.length) { const v = num(r.values[0].value); return v == null ? 0 : v; }
  const v = num(r.value);
  return v == null ? 0 : v;
}

export function cprOf(x) { return x && x.cost_per_result ? num(x.cost_per_result.value) : null; }

export const PLACE_NAMES = {
  'facebook/feed': 'Facebook Feed', 'facebook/facebook_reels': 'Facebook Reels', 'facebook/facebook_stories': 'Facebook Stories',
  'facebook/instream_video': 'Facebook In-stream', 'facebook/facebook_profile_feed': 'Facebook Feed do perfil', 'facebook/marketplace': 'Facebook Marketplace',
  'facebook/search': 'Facebook Pesquisa', 'facebook/facebook_notification': 'Facebook Notificações', 'facebook/facebook_reels_overlay': 'Facebook Reels (overlay)',
  'facebook/video_feeds': 'Facebook Vídeo Feeds', 'facebook/right_hand_column': 'Facebook Coluna direita', 'facebook/biz_disco_feed': 'Facebook Business Explore',
  'instagram/feed': 'Instagram Feed', 'instagram/instagram_reels': 'Instagram Reels', 'instagram/instagram_stories': 'Instagram Stories',
  'instagram/instagram_search': 'Instagram Pesquisa', 'instagram/instagram_profile_feed': 'Instagram Feed do perfil', 'instagram/instagram_explore': 'Instagram Explorar',
  'instagram/instagram_explore_grid_home': 'Instagram Explorar', 'audience_network/classic': 'Audience Network', 'audience_network/rewarded_video': 'Audience Network (vídeo)',
  'messenger/messenger_inbox': 'Messenger', 'unknown/unknown': 'Não identificado',
};
export function placeName(p, q) {
  return PLACE_NAMES[(p || '') + '/' + (q || '')] || ((p || '') + ' · ' + (q || ''));
}

// ---------- os limites das regras, num lugar só ----------
// Mexer aqui muda a tela e o alerta ao mesmo tempo, que é o ponto.
export const RULES = {
  leadsPerWeekGood: 50,      // o que a Meta pede para manter a otimização
  leadsPerWeekWarn: 25,
  trendWarn: 5,              // % de alta no custo por lead
  trendBad: 15,
  freqWarn: 1.8,
  freqBad: 2.5,
  ctrWarn: -10,              // % de queda do CTR contra a semana anterior
  ctrBad: -20,
  dryWarn: 20,               // % dos dias com gasto e nenhum lead
  dryBad: 35,
  budgetUseWarn: 80,         // % do orçamento diário efetivamente gasto
  targetWarn: 0,             // % acima da meta de custo por lead
  targetBad: 30,
  wasteRatio: 1.3,           // quanto um item precisa custar acima da média para contar
  wasteMinLeads: 3,
  wasteShareWarn: 5,         // % do gasto do período preso no item mais caro
  wasteShareBad: 15,
  budgetStep: 0.2,           // o aumento que a Meta aceita sem reiniciar a aprendizagem
  reassessDays: 3,
};

function iso(d) { return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
export function todayISO() { return iso(new Date()); }
export function addDays(dateISO, n) { const d = new Date(dateISO + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }

function cplOf(rows) {
  const s = rows.reduce((x, r) => x + r.spend, 0);
  const l = rows.reduce((x, r) => x + r.leads, 0);
  return l ? s / l : null;
}

/**
 * @param {object} data  { totals, daily, adsets, ads, places, learn } — linhas cruas de lib/meta.js
 * @param {object} opts  { target: number|null, today: 'YYYY-MM-DD' }
 */
export function buildAnalysis(data, opts) {
  const o = opts || {};
  const target = o.target || null;
  const today = o.today || todayISO();

  const t0 = (data.totals || [])[0] || null;
  const totals = t0 ? {
    spend: num(t0.amount_spent), impressions: num(t0.impressions), reach: num(t0.reach),
    frequency: num(t0.frequency), clicks: num(t0.clicks), ctr: num(t0.ctr), cpm: num(t0.cpm),
    leads: leadsOf(t0), cpl: cprOf(t0), status: t0.effective_status,
    budget: t0.daily_budget != null ? num(t0.daily_budget) : null,
    name: t0.name, objective: t0.objective,
  } : null;

  const allDays = (data.daily || [])
    .map((r) => ({ d: r.date_start, spend: num(r.amount_spent) || 0, leads: leadsOf(r), imp: num(r.impressions) || 0, clicks: num(r.clicks) || 0 }))
    .filter((r) => r.d)
    .sort((a, b) => (a.d < b.d ? -1 : 1));
  // O dia de hoje ainda é parcial: fica fora de tudo que envolve tendência.
  const days = allDays.filter((r) => r.d !== today);
  const spend = days.reduce((s, r) => s + r.spend, 0);
  const leads = days.reduce((s, r) => s + r.leads, 0);
  const cpl = leads ? spend / leads : null;

  const signals = [];
  const push = (key, level, value, args) => signals.push({ key, level, value, args: args || {} });

  // 1. fase de aprendizagem
  const learn = (data.learn || []).filter((r) => r.effective_status === 'ACTIVE');
  const stages = learn.map((r) => ({
    name: r.name || r.id,
    status: String((r.learning_stage_info || {}).status || '').toUpperCase(),
  }));
  const learning = stages.filter((s) => s.status === 'LEARNING').map((s) => s.name);
  const stuck = stages.filter((s) => s.status === 'FAIL' || s.status === 'LEARNING_LIMITED').map((s) => s.name);
  if (stuck.length) push('learn', 'bad', 'stuck', { sets: stuck });
  else if (learning.length) push('learn', 'warn', 'learning', { sets: learning });
  else if (stages.length) push('learn', 'ok', 'done', {});

  // 2. volume de conversão por semana
  const last7 = days.slice(-7), prev7 = days.slice(-14, -7);
  const leads7 = last7.reduce((s, r) => s + r.leads, 0);
  if (days.length >= 7) {
    const level = leads7 >= RULES.leadsPerWeekGood ? 'ok' : leads7 >= RULES.leadsPerWeekWarn ? 'warn' : 'bad';
    push('vol', level, leads7, { missing: Math.max(0, RULES.leadsPerWeekGood - leads7) });
  }

  // 3. tendência do custo por lead
  const withLeads = days.filter((r) => r.leads > 0);
  let trend = null;
  if (withLeads.length >= 4) {
    const k = Math.min(3, Math.floor(withLeads.length / 2));
    const before = cplOf(withLeads.slice(-2 * k, -k));
    const after = cplOf(withLeads.slice(-k));
    if (before && after) trend = { k, before, after, pct: ((after - before) / before) * 100 };
  }
  if (trend) {
    const level = trend.pct >= RULES.trendBad ? 'bad' : trend.pct >= RULES.trendWarn ? 'warn' : 'ok';
    push('trend', level, trend.pct, trend);
  }

  // 4. frequência
  if (totals && totals.frequency != null) {
    const f = totals.frequency;
    push('freq', f > RULES.freqBad ? 'bad' : f > RULES.freqWarn ? 'warn' : 'ok', f, {});
  }

  // 5. CTR: últimos 7 dias contra os 7 anteriores
  const ctrOf = (rows) => { const i = rows.reduce((s, r) => s + r.imp, 0), c = rows.reduce((s, r) => s + r.clicks, 0); return i ? (c / i) * 100 : null; };
  const ctrNow = ctrOf(last7), ctrBefore = ctrOf(prev7);
  if (ctrNow != null && ctrBefore) {
    const delta = ((ctrNow - ctrBefore) / ctrBefore) * 100;
    push('ctr', delta <= RULES.ctrBad ? 'bad' : delta <= RULES.ctrWarn ? 'warn' : 'ok', ctrNow, { delta });
  }

  // 6. dias que gastaram sem trazer lead
  const spending = days.filter((r) => r.spend > 0);
  const dry = spending.filter((r) => r.leads === 0);
  if (days.length >= 5 && dry.length) {
    const share = (dry.length / spending.length) * 100;
    const lost = dry.reduce((s, r) => s + r.spend, 0);
    push('dry', share >= RULES.dryBad ? 'bad' : share >= RULES.dryWarn ? 'warn' : 'ok', lost, { count: dry.length, total: spending.length, share });
  }

  // 7. uso do orçamento
  const budget = totals ? totals.budget : null;
  const perDay = spending.length ? spending.reduce((s, r) => s + r.spend, 0) / spending.length : null;
  let budgetUse = null;
  if (budget && perDay) {
    budgetUse = (perDay / budget) * 100;
    push('budget', budgetUse < RULES.budgetUseWarn ? 'warn' : 'ok', budgetUse, { perDay, budget });
  }

  // 8. custo por lead contra a meta que a pessoa definiu
  if (target && cpl) {
    const delta = ((cpl - target) / target) * 100;
    push('target', delta > RULES.targetBad ? 'bad' : delta > RULES.targetWarn ? 'warn' : 'ok', cpl, { delta, target });
  }

  // ---------- onde o dinheiro está mal distribuído ----------
  const over = (list) => (!cpl ? [] : list
    .filter((x) => x.leads >= RULES.wasteMinLeads && x.cpl != null && x.cpl >= cpl * RULES.wasteRatio)
    .map((x) => ({ ...x, over: (x.cpl / cpl - 1) * 100, save: Math.max(0, x.spend - x.leads * cpl) }))
    .sort((a, b) => b.save - a.save));

  const adRows = (data.ads || []).map((r) => ({
    id: r.id ? String(r.id) : undefined,
    name: r.name || r.ad_name || r.id, status: r.effective_status,
    spend: num(r.amount_spent) || 0, leads: leadsOf(r), cpl: cprOf(r),
  }));
  const stateMap = {};
  (data.adsets || []).forEach((r) => {
    if (!r.region) return;
    const s = stateMap[r.region] || (stateMap[r.region] = { name: r.region, spend: 0, leads: 0 });
    s.spend += num(r.amount_spent) || 0;
    s.leads += leadsOf(r);
  });
  const stateRows = Object.values(stateMap).map((s) => ({ ...s, cpl: s.leads ? s.spend / s.leads : null }));
  const placeRows = (data.places || []).map((r) => ({
    name: placeName(r.publisher_platform, r.platform_position),
    spend: num(r.amount_spent) || 0, leads: leadsOf(r), cpl: cprOf(r),
  }));

  const waste = {
    ads: over(adRows.filter((a) => a.status === 'ACTIVE')),
    states: over(stateRows),
    places: over(placeRows),
  };

  // 9. o desperdício precisa pesar no veredito, não só aparecer numa tabela
  const worst = [].concat(waste.ads, waste.states, waste.places).sort((a, b) => b.save - a.save)[0] || null;
  if (worst && spend) {
    const share = (worst.save / spend) * 100;
    if (share >= RULES.wasteShareWarn) {
      push('waste', share >= RULES.wasteShareBad ? 'bad' : 'warn', worst.save, { share, item: worst });
    }
  }

  // ---------- veredito ----------
  const bad = signals.filter((s) => s.level === 'bad');
  const warn = signals.filter((s) => s.level === 'warn');
  let verdict = { level: 'ok', bad: [], warn: [] };
  if (bad.length) verdict = { level: 'bad', bad: bad.map((s) => s.key), warn: warn.map((s) => s.key) };
  else if (warn.length) verdict = { level: 'warn', bad: [], warn: warn.map((s) => s.key) };
  const paused = !!(totals && totals.status && totals.status !== 'ACTIVE');
  if (paused) verdict = { level: 'off', bad: [], warn: [] };

  // ---------- orçamento: subir ou esperar ----------
  const blockers = [];
  if (learning.length || stuck.length) blockers.push('learning');
  if (trend && trend.pct >= RULES.trendWarn) blockers.push('trend');
  if (target && cpl && cpl > target) blockers.push('target');
  if (budgetUse != null && budgetUse < RULES.budgetUseWarn) blockers.push('underspend');
  if (totals && totals.frequency != null && totals.frequency > RULES.freqBad) blockers.push('frequency');
  const budgetPlan = {
    budget, perDay, use: budgetUse,
    canRaise: !blockers.length && !!budget && !paused,
    blockers,
    next: budget ? Math.round(budget * (1 + RULES.budgetStep)) : null,
    reassess: addDays(today, RULES.reassessDays),
  };

  // ---------- plano de ação, na ordem em que eu faria ----------
  const actions = [];
  if (paused) actions.push({ code: 'reactivate' });
  if (stuck.length) actions.push({ code: 'unstick', sets: stuck });
  if (learning.length) actions.push({ code: 'dont_touch' });
  if (trend && trend.pct >= RULES.trendBad) actions.push({ code: 'new_creative_trend', pct: trend.pct });
  if (totals && totals.frequency != null && totals.frequency > RULES.freqBad) actions.push({ code: 'new_creative_freq' });
  if (waste.ads.length) actions.push({ code: 'pause_ad', item: waste.ads[0] });
  if (waste.states.length >= 2) actions.push({ code: 'exclude_state', item: waste.states[0], cpl });
  if (budgetPlan.canRaise) actions.push({ code: 'raise_budget', from: budget, to: budgetPlan.next, on: budgetPlan.reassess });
  else if (budget && !paused) actions.push({ code: 'hold_budget', blockers, on: budgetPlan.reassess });
  if (!actions.length) actions.push({ code: 'nothing' });

  return {
    totals, cpl, spend, leads, trend,
    days: allDays, clean: days,
    signals, waste, verdict, budget: budgetPlan, actions, target, paused,
  };
}

// ================= criativos =================
//
// Julga cada criativo contra os outros do mesmo período. As perguntas são as
// de quem faz vídeo: o gancho prende (3 s ÷ impressões)? quem parou segue até
// o fim (ThruPlay ÷ 3 s)? e, no fim das contas, quanto custa o lead?

export const CREATIVE_RULES = {
  minLeads: 3,           // abaixo disso não dá para julgar custo por lead
  scaleRatio: 0.8,       // custo por lead ≤ 80% da média → escalar
  replaceRatio: 1.3,     // ≥ 130% da média → trocar
  hookGood: 25,          // % de impressões que viram 3 s de vídeo
  hookWeak: 15,
  holdGood: 35,          // % dos 3 s que viram ThruPlay
  holdWeak: 20,
  freqFatigue: 2.5,
  minImpressions: 1000,  // abaixo disso as taxas de vídeo são ruído
  winnerScore: 60,       // nota mínima para entrar em "vencedores"
  wCpl: 50,              // pesos da nota (só entram as partes que existem)
  wCtr: 20,
  wHook: 15,
  wHold: 15,
};

// Posição percentual de um valor dentro do conjunto (percentil clássico): quanto
// maior, melhor colocado. O próprio valor conta meio ponto, então o melhor de um
// grupo pequeno não chega a 100 — com 3 criativos o primeiro fica em 83.
// Empates ficam no meio da faixa. Menos de dois valores não dá para ranquear.
export function pctRank(values, v, lowerIsBetter) {
  if (v == null) return null;
  const vals = (values || []).filter((x) => x != null && Number.isFinite(x));
  if (vals.length < 2) return null;
  let worse = 0, equal = 0;
  for (const x of vals) {
    if (x === v) equal++;
    else if (lowerIsBetter ? x > v : x < v) worse++;
  }
  return ((worse + equal / 2) / vals.length) * 100;
}

export function rankCreatives(rows, opts) {
  const R = Object.assign({}, CREATIVE_RULES, (opts && opts.rules) || {});
  const list = (rows || []).map((g) => {
    const impressions = Number(g.impressions) || 0;
    const views3s = Number(g.views3s) || 0;
    const thruplay = Number(g.thruplay) || 0;
    const p100 = Number(g.p100) || 0;
    const hook = g.type === 'video' && impressions >= R.minImpressions ? (views3s / impressions) * 100 : null;
    const hold = g.type === 'video' && views3s >= 50 ? (thruplay / views3s) * 100 : null;
    const finish = g.type === 'video' && views3s >= 50 ? (p100 / views3s) * 100 : null;
    const reach = Number(g.reach) || 0;
    const frequency = g.frequency != null ? Number(g.frequency) : (reach ? impressions / reach : null);
    const cpl = g.cpl != null ? Number(g.cpl) : (g.leads ? Number(g.spend) / Number(g.leads) : null);
    return {
      ...g,
      impressions, views3s, thruplay, p100, frequency, cpl,
      hook, hold, finish,
      share: 0,
    };
  });

  const totalSpend = list.reduce((s, g) => s + (g.spend || 0), 0);
  const totalLeads = list.reduce((s, g) => s + (g.leads || 0), 0);
  const avgCpl = totalLeads ? totalSpend / totalLeads : null;

  list.forEach((g) => {
    g.share = totalSpend ? (g.spend / totalSpend) * 100 : 0;
    g.vsAvg = avgCpl && g.cpl != null ? (g.cpl / avgCpl - 1) * 100 : null;
    const flags = [];
    if (g.frequency != null && g.frequency > R.freqFatigue) flags.push('fatigue');
    if (g.hook != null && g.hook < R.hookWeak) flags.push('weak_hook');
    if (g.hold != null && g.hold < R.holdWeak) flags.push('weak_hold');
    if (g.hook != null && g.hook >= R.hookGood) flags.push('strong_hook');
    if (g.hold != null && g.hold >= R.holdGood) flags.push('strong_hold');
    g.flags = flags;

    let verdict = 'few';
    if (g.leads >= R.minLeads && avgCpl && g.cpl != null) {
      if (g.cpl <= avgCpl * R.scaleRatio) verdict = 'scale';
      else if (g.cpl >= avgCpl * R.replaceRatio) verdict = 'replace';
      else verdict = 'keep';
    }
    if (verdict === 'scale' && flags.includes('fatigue')) verdict = 'refresh'; // bom, mas cansando
    g.verdict = verdict;
    g.judged = g.leads >= R.minLeads && g.cpl != null;
  });

  // ---- nota 0-100: posição de cada criativo dentro do próprio período ----
  // Custo por lead e CTR comparam todo mundo; gancho e retenção só entre vídeos,
  // porque imagem não tem como ter essas taxas.
  const ctrOf = (g) => (g.link_ctr != null ? g.link_ctr : g.ctr != null ? g.ctr : null);
  const cplVals = list.filter((g) => g.judged).map((g) => g.cpl);
  const ctrVals = list.filter((g) => g.judged).map(ctrOf).filter((x) => x != null);
  const hookVals = list.filter((g) => g.hook != null).map((g) => g.hook);
  const holdVals = list.filter((g) => g.hold != null).map((g) => g.hold);

  list.forEach((g) => {
    if (!g.judged) { g.score = null; g.scoreParts = null; g.winner = false; return; }
    const parts = [];
    const add = (key, r, w) => { if (r != null) parts.push({ key, rank: r, weight: w }); };
    add('cpl', pctRank(cplVals, g.cpl, true), R.wCpl);
    add('ctr', pctRank(ctrVals, ctrOf(g), false), R.wCtr);
    if (g.type === 'video') {
      add('hook', pctRank(hookVals, g.hook, false), R.wHook);
      add('hold', pctRank(holdVals, g.hold, false), R.wHold);
    }
    const wsum = parts.reduce((s, p) => s + p.weight, 0);
    g.scoreParts = parts;
    g.score = wsum ? Math.round(parts.reduce((s, p) => s + p.rank * p.weight, 0) / wsum) : null;
    // Vencedor = acima da nota de corte E custando no máximo a média do período.
    g.winner = g.score != null && g.score >= R.winnerScore && g.vsAvg != null && g.vsAvg <= 0;
  });

  list.slice().sort((a, b) => (b.score || -1) - (a.score || -1))
    .forEach((g, i) => { g.rank = g.score != null ? i + 1 : null; });

  const byType = (t) => {
    const sub = list.filter((g) => g.type === t);
    const spend = sub.reduce((s, g) => s + (g.spend || 0), 0);
    const leads = sub.reduce((s, g) => s + (g.leads || 0), 0);
    const imp = sub.reduce((s, g) => s + g.impressions, 0);
    const clicks = sub.reduce((s, g) => s + (g.clicks || 0), 0);
    return { count: sub.length, spend, leads, cpl: leads ? spend / leads : null, ctr: imp ? (clicks / imp) * 100 : null, share: totalSpend ? (spend / totalSpend) * 100 : 0 };
  };

  const sorted = list.slice().sort((a, b) => {
    const order = { scale: 0, refresh: 1, keep: 2, few: 3, replace: 4 };
    if (order[a.verdict] !== order[b.verdict]) return order[a.verdict] - order[b.verdict];
    if (a.cpl != null && b.cpl != null) return a.cpl - b.cpl;
    return b.spend - a.spend;
  });

  const best = sorted.find((g) => g.verdict === 'scale' || g.verdict === 'refresh' || g.verdict === 'keep') || null;
  const worst = list.filter((g) => g.verdict === 'replace').sort((a, b) => b.spend - a.spend)[0] || null;
  const bestHook = list.filter((g) => g.hook != null).sort((a, b) => b.hook - a.hook)[0] || null;
  const bestHold = list.filter((g) => g.hold != null).sort((a, b) => b.hold - a.hold)[0] || null;
  const winners = list.filter((g) => g.winner).sort((a, b) => b.score - a.score);
  const judgedCount = list.filter((g) => g.judged).length;

  return {
    list: sorted, totalSpend, totalLeads, avgCpl,
    video: byType('video'), image: byType('image'),
    best, worst, bestHook, bestHold,
    winners, judgedCount, minLeads: R.minLeads, winnerScore: R.winnerScore,
  };
}
