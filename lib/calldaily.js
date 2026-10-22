// Monta o relatório de um dia: busca (lib/ghlcalls.js) + motor (lib/callreport.js).
//
// Fica num arquivo só para a tela e o cron pedirem exatamente a mesma coisa.
// O motor continua puro e a camada de acesso continua sem saber de regra.

import { fetchDayCalls, agentNames, todayKey, shiftDay, tzWeekday, TZ } from './ghlcalls.js';
import { buildCallReport } from './callreport.js';

const BUDGET_MS = Number(process.env.GHL_CALLS_BUDGET_MS || 45000);

export function resolveDateKey(raw, tz = TZ) {
  const s = String(raw || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (s === 'yesterday') return shiftDay(todayKey(tz), -1);
  return todayKey(tz);
}

/**
 * @param {string} dateKey  'YYYY-MM-DD' no fuso do relatório
 * @param {Object} opts     { tz, budgetMs }
 */
export async function dailyCallReport(dateKey, { tz = TZ, budgetMs = BUDGET_MS } = {}) {
  const key = resolveDateKey(dateKey, tz);
  const deadline = Date.now() + budgetMs;

  const fetched = await fetchDayCalls(key, { deadline, tz });
  // Nomes dos atendentes só se ainda houver tempo: o relatório sem nome ainda
  // serve, o relatório que estoura o tempo não serve para nada.
  const agents = Date.now() < deadline - 4000 ? await agentNames() : {};

  const report = buildCallReport(fetched.calls, {
    dateKey: key,
    tz,
    weekday: tzWeekday(key, tz),
    agents,
    truncated: fetched.truncated,
    partial: key === todayKey(tz),
  });

  report.source = {
    version: fetched.version,
    dateFormat: fetched.dateFormat,
    pages: fetched.pages,
    reportedTotal: fetched.total,
    agentsResolved: Object.keys(agents).length,
  };
  return report;
}
