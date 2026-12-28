// Camada de acesso ao GoHighLevel (LeadConnector API v2).
// Roda SÓ no servidor: o token nunca é enviado ao navegador.

const BASE = 'https://services.leadconnectorhq.com';
const API_VERSION = '2021-07-28';

function token() {
  return (process.env.GHL_API_TOKEN || '').trim();
}
function appUrl() {
  return (process.env.GHL_APP_URL || 'https://app.gohighlevel.com').replace(/\/$/, '');
}
function locationId() {
  return (process.env.GHL_LOCATION_ID || '').trim();
}
export function ghlConfigured() {
  return Boolean(token() && locationId());
}

class GhlError extends Error {
  constructor(code, message, retryable = false) {
    super(message);
    this.code = code;
    this.retryable = retryable;
  }
}

async function call(path, { method = 'GET', body, query, version, signal } = {}) {
  if (!ghlConfigured()) {
    throw new GhlError('ghl_not_configured', 'Faltam GHL_API_TOKEN e GHL_LOCATION_ID no servidor.');
  }
  const url = new URL(BASE + path);
  Object.entries(query || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  });
  let res;
  try {
    res = await fetch(url.toString(), {
      method,
      signal,
      headers: {
        Authorization: `Bearer ${token()}`,
        // Quase tudo nesta API responde em 2021-07-28. A exportação de
        // mensagens é a exceção: ela só existe em 2021-04-15 e em v3. Por isso
        // a versão é por chamada, não global.
        Version: version || API_VERSION,
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
  } catch (e) {
    throw new GhlError('ghl_unavailable', 'Não foi possível falar com o GoHighLevel.', true);
  }
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch (e) {
    data = {};
  }
  if (res.status === 401 || res.status === 403) {
    throw new GhlError('ghl_unauthorized', 'O token do GoHighLevel é inválido ou não tem permissão de leitura.');
  }
  if (res.status === 429) throw new GhlError('ghl_rate_limited', 'Limite de chamadas do GoHighLevel atingido.', true);
  if (!res.ok) {
    const msg = (data && (data.message || data.error)) || `HTTP ${res.status}`;
    throw new GhlError('ghl_error', Array.isArray(msg) ? msg.join('; ') : String(msg));
  }
  return data;
}

// ---------- período ----------

function iso(d) {
  return new Date(d).toISOString();
}

// Dia no fuso do negócio (Massachusetts). en-CA devolve YYYY-MM-DD.
const REPORT_TZ = process.env.REPORT_TZ || 'America/New_York';
function dayKeyTZ(dateVal) {
  if (!dateVal) return null;
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-CA', { timeZone: REPORT_TZ });
}

// Série diária sem buracos: do início ao fim do período, com zero nos dias sem
// movimento. Não passa de hoje, e só o dia de hoje sai marcado como parcial.
// Sem `since` (período "desde o início"), começa no primeiro dia com dado.
export function fillDaily(map, since, until, today) {
  const days = [...map.keys()].sort();
  // Lead da noite anterior no fuso do negócio pode cair um dia antes de `since`
  // (o período é cortado em UTC); esse dia entra para o total continuar batendo.
  const first = [since, days[0]].filter(Boolean).sort()[0];
  if (!first) return [];
  const last = [until < today ? until : today, days[days.length - 1]].filter(Boolean).sort().pop();
  const out = [];
  for (const d = new Date(`${first}T00:00:00Z`); ; d.setUTCDate(d.getUTCDate() + 1)) {
    const day = d.toISOString().slice(0, 10);
    if (day > last) return out;
    const v = map.get(day) || { contacts: 0, pipeline: 0 };
    out.push({ day, contacts: v.contacts, pipeline: v.pipeline, partial: day === today });
  }
}

export function resolveRange(period) {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const startOfDay = (dt) => new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
  const daysAgo = (n) => {
    const d = startOfDay(now);
    d.setUTCDate(d.getUTCDate() - n + 1);
    return d;
  };
  const end = new Date(Date.UTC(y, m, now.getUTCDate(), 23, 59, 59));

  if (period && period.time_range) {
    let tr = period.time_range;
    if (typeof tr === 'string') {
      try {
        tr = JSON.parse(tr);
      } catch (e) {
        tr = null;
      }
    }
    if (tr && tr.since && tr.until) {
      return { since: iso(`${tr.since}T00:00:00Z`), until: iso(`${tr.until}T23:59:59Z`) };
    }
  }

  const preset = (period && period.date_preset) || 'last_30d';
  const q = Math.floor(m / 3);
  const map = {
    today: [startOfDay(now), end],
    yesterday: [daysAgo(2), new Date(startOfDay(now).getTime() - 1)],
    last_7d: [daysAgo(7), end],
    last_14d: [daysAgo(14), end],
    last_28d: [daysAgo(28), end],
    last_30d: [daysAgo(30), end],
    last_90d: [daysAgo(90), end],
    this_month: [new Date(Date.UTC(y, m, 1)), end],
    last_month: [new Date(Date.UTC(y, m - 1, 1)), new Date(Date.UTC(y, m, 1) - 1)],
    this_quarter: [new Date(Date.UTC(y, q * 3, 1)), end],
    last_quarter: [new Date(Date.UTC(y, q * 3 - 3, 1)), new Date(Date.UTC(y, q * 3, 1) - 1)],
    this_year: [new Date(Date.UTC(y, 0, 1)), end],
    last_year: [new Date(Date.UTC(y - 1, 0, 1)), new Date(Date.UTC(y, 0, 1) - 1)],
    maximum: [new Date(Date.UTC(2020, 0, 1)), end],
  };
  const [a, b] = map[preset] || map.last_30d;
  return { since: iso(a), until: iso(b) };
}

// ---------- atribuição ----------

// A atribuição do GHL muda de nome conforme a origem do lead; procuramos
// em várias chaves possíveis antes de desistir.
const CAMPAIGN_KEYS = ['campaignId', 'campaign_id', 'utmCampaignId', 'adCampaignId', 'fbCampaignId'];
const ADSET_KEYS = ['adGroupId', 'adgroupId', 'ad_group_id', 'adSetId', 'adsetId', 'utmAdGroupId'];
const AD_KEYS = ['adId', 'ad_id', 'utmAdId', 'fbAdId'];
const CAMPAIGN_NAME_KEYS = ['campaign', 'campaignName', 'utmCampaign'];

function firstDigits(obj, keys) {
  for (const k of keys) {
    const v = obj && obj[k];
    if (v === undefined || v === null || v === '') continue;
    const s = String(v).trim();
    if (/^\d{6,}$/.test(s)) return s;
  }
  return null;
}

function firstValue(obj, keys) {
  for (const k of keys) {
    const v = obj && obj[k];
    if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
  }
  return null;
}

function attributionList(contact) {
  const out = [];
  if (Array.isArray(contact.attributions)) out.push(...contact.attributions);
  ['attributionSource', 'lastAttributionSource', 'firstAttributionSource'].forEach((k) => {
    if (contact[k] && typeof contact[k] === 'object') out.push(contact[k]);
  });
  return out;
}

export function readAttribution(contact) {
  const sources = attributionList(contact);
  for (const src of sources) {
    const campaignId = firstDigits(src, CAMPAIGN_KEYS);
    const adsetId = firstDigits(src, ADSET_KEYS);
    const adId = firstDigits(src, AD_KEYS);
    if (campaignId || adsetId || adId) {
      return {
        campaignId,
        adsetId,
        adId,
        campaignName: firstValue(src, CAMPAIGN_NAME_KEYS),
        source: firstValue(src, ['sessionSource', 'utmSource', 'referrer']),
      };
    }
  }
  for (const src of sources) {
    const name = firstValue(src, CAMPAIGN_NAME_KEYS);
    if (name) {
      return {
        campaignId: null,
        adsetId: null,
        adId: null,
        campaignName: name,
        source: firstValue(src, ['sessionSource', 'utmSource', 'referrer']),
      };
    }
  }
  return { campaignId: null, adsetId: null, adId: null, campaignName: null, source: null };
}

// ---------- descartados (por tag) ----------

const DEFAULT_DISCARD_TAGS = ['delete', 'deletado', 'out of state', 'sem interesse'];
function discardTags() {
  const raw = (process.env.GHL_DISCARD_TAGS || '').trim();
  const list = raw ? raw.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean) : DEFAULT_DISCARD_TAGS;
  return list;
}
export function discardTagOf(contact) {
  const tags = Array.isArray(contact.tags) ? contact.tags.map((t) => String(t).toLowerCase().trim()) : [];
  if (!tags.length) return null;
  for (const want of discardTags()) {
    const hit = tags.find((t) => t === want || t.includes(want));
    if (hit) return hit;
  }
  return null;
}

// ---------- etapas: avançou / fechou (funil por agente) ----------

// Os nomes das etapas variam de conta para conta, por isso a regra é por
// trecho do nome, sem acento e sem caixa. Dá para trocar sem mexer no código:
// GHL_ADVANCED_STAGES e GHL_CLOSED_STAGES, listas separadas por vírgula.
const DEFAULT_ADVANCED_STAGES = ['document', 'docs', 'pre-aprov', 'pre aprov', 'preaprov', 'pre-approv', 'pre approv', 'preapprov', 'aplica', 'application'];
const DEFAULT_CLOSED_STAGES = ['pre-aprovad', 'pre aprovad', 'preaprovad', 'pre-approved', 'pre approved', 'preapproved', 'fechad', 'closed', 'funded', 'won', 'ganho'];

function fold(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
function stageList(envName, fallback) {
  const raw = (process.env[envName] || '').trim();
  return raw ? raw.split(',').map(fold).filter(Boolean) : fallback;
}
export function stageRules() {
  return {
    advanced: stageList('GHL_ADVANCED_STAGES', DEFAULT_ADVANCED_STAGES),
    closed: stageList('GHL_CLOSED_STAGES', DEFAULT_CLOSED_STAGES),
  };
}
// Devolve 'closed', 'advanced' ou null para uma oportunidade.
export function stageLevel(stageName, status, rules) {
  const r = rules || stageRules();
  const st = String(status || '').toLowerCase();
  if (st === 'won') return 'closed';
  const n = fold(stageName);
  if (!n) return null;
  if (r.closed.some((k) => n.includes(k))) return 'closed';
  if (r.advanced.some((k) => n.includes(k))) return 'advanced';
  return null;
}

// ---------- buscas ----------

async function searchContacts(range) {
  // Caminho principal: POST /contacts/search com filtro de data.
  try {
    const out = [];
    let page = 1;
    while (page <= 40) {
      const data = await call('/contacts/search', {
        method: 'POST',
        body: {
          locationId: locationId(),
          page,
          pageLimit: 100,
          filters: [
            {
              field: 'dateAdded',
              operator: 'range',
              value: { gte: range.since, lte: range.until },
            },
          ],
          sort: [{ field: 'dateAdded', direction: 'desc' }],
        },
      });
      const rows = data.contacts || data.contact || [];
      out.push(...rows);
      if (rows.length < 100) break;
      page += 1;
    }
    return out;
  } catch (e) {
    if (e.code === 'ghl_unauthorized' || e.code === 'ghl_not_configured') throw e;
    return legacyContacts(range);
  }
}

// Alternativa: GET /contacts/ paginado por startAfter (epoch ms).
async function legacyContacts(range) {
  const out = [];
  const sinceMs = new Date(range.since).getTime();
  const untilMs = new Date(range.until).getTime();
  let startAfter = untilMs;
  let startAfterId;
  for (let i = 0; i < 40; i += 1) {
    const data = await call('/contacts/', {
      query: { locationId: locationId(), limit: 100, startAfter, startAfterId },
    });
    const rows = data.contacts || [];
    if (!rows.length) break;
    out.push(...rows);
    const last = rows[rows.length - 1];
    const ts = new Date(last.dateAdded || last.createdAt || 0).getTime();
    startAfter = ts;
    startAfterId = last.id;
    if (!ts || ts < sinceMs) break;
  }
  return out.filter((c) => {
    const ts = new Date(c.dateAdded || c.createdAt || 0).getTime();
    return ts >= sinceMs && ts <= untilMs;
  });
}

async function searchOpportunities(range) {
  const out = [];
  let startAfter;
  let startAfterId;
  for (let i = 0; i < 40; i += 1) {
    const data = await call('/opportunities/search', {
      query: {
        location_id: locationId(),
        limit: 100,
        startAfter,
        startAfterId,
        date: undefined,
      },
    });
    const rows = data.opportunities || [];
    if (!rows.length) break;
    out.push(...rows);
    const meta = data.meta || {};
    if (!meta.startAfter && !meta.startAfterId) break;
    startAfter = meta.startAfter;
    startAfterId = meta.startAfterId;
    if (rows.length < 100) break;
  }
  const sinceMs = new Date(range.since).getTime();
  const untilMs = new Date(range.until).getTime();
  return out.filter((o) => {
    const ts = new Date(o.createdAt || o.dateAdded || 0).getTime();
    return !ts || (ts >= sinceMs && ts <= untilMs);
  });
}

let usersLastError = null;

// Nomes manuais, para quando o token não tem users.readonly: "id:Nome,id:Nome"
function manualUserNames() {
  const raw = (process.env.GHL_USER_NAMES || '').trim();
  const map = new Map();
  if (!raw) return map;
  raw.split(',').forEach((pair) => {
    const i = pair.indexOf(':');
    if (i > 0) map.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
  });
  return map;
}

function userLabel(u) {
  return [u.firstName, u.lastName].filter(Boolean).join(' ') || u.name || u.email || String(u.id);
}

// Exposto para lib/ghlcalls.js: o relatório de ligações precisa do mesmo mapa
// de atendentes, e não vale a pena ter duas cópias disso.
export async function ghlUsers() {
  return users();
}

// Exposto para lib/ghlcalls.js. Mantém token, cabeçalhos e tradução de erro
// num só lugar — quem chama escolhe só o caminho, a query e a versão.
export function ghlGet(path, opts) {
  return call(path, { ...(opts || {}), method: 'GET' });
}

async function users() {
  const map = manualUserNames();
  usersLastError = null;
  const attempts = [
    () => call('/users/', { query: { locationId: locationId() } }),
    () => call('/users/search', { query: { locationId: locationId(), limit: 100 } }),
  ];
  for (const attempt of attempts) {
    try {
      const data = await attempt();
      (data.users || []).forEach((u) => {
        if (!map.has(String(u.id))) map.set(String(u.id), userLabel(u));
      });
      if (data.users && data.users.length) return map;
    } catch (e) {
      usersLastError = `${e.code || 'erro'}: ${e.message || ''}`;
    }
  }
  return map;
}

async function pipelines() {
  try {
    const data = await call('/opportunities/pipelines', { query: { locationId: locationId() } });
    const map = new Map();
    (data.pipelines || []).forEach((p) => {
      (p.stages || []).forEach((s, idx) => {
        map.set(String(s.id), { name: s.name, order: idx, pipeline: p.name });
      });
    });
    return map;
  } catch (e) {
    return new Map();
  }
}

// ---------- agregação ----------

const cache = new Map();

function cacheKey(range) {
  return `${range.since}|${range.until}`;
}

export async function crmSummary(period, opts) {
  const range = resolveRange(period);
  const key = cacheKey(range);
  const hit = cache.get(key);
  // "Atualizar agora" pede dado novo, mas nunca mais de uma vez por minuto
  // por período: protege o limite de chamadas do GHL.
  const maxAge = opts && opts.fresh ? 60 * 1000 : 10 * 60 * 1000;
  if (hit && Date.now() - hit.at < maxAge) return hit.value;

  const [contacts, opps, stageMap, userMap] = await Promise.all([
    searchContacts(range),
    searchOpportunities(range).catch(() => []),
    pipelines(),
    users(),
  ]);
  const agentName = (id) => (id ? userMap.get(String(id)) || `Usuário ${String(id).slice(0, 6)}` : 'Sem atendente');

  const oppsByContact = new Map();
  opps.forEach((o) => {
    const cid = String(o.contactId || (o.contact && o.contact.id) || '');
    if (!cid) return;
    const list = oppsByContact.get(cid) || [];
    list.push(o);
    oppsByContact.set(cid, list);
  });

  const rules = stageRules();
  const stageHits = { advanced: new Set(), closed: new Set() };
  const byCampaign = new Map();
  const byAgent = new Map();
  // Série diária: contatos novos e quantos entraram no pipeline (viraram
  // oportunidade) por dia, no fuso do negócio. Conta geral + por campanha.
  const dailyAll = new Map();
  const bumpDay = (map, day, field) => {
    if (!day) return;
    const e = map.get(day) || { contacts: 0, pipeline: 0 };
    e[field] += 1;
    map.set(day, e);
  };
  const leads = [];
  const stageTotals = new Map();
  let matched = 0;
  let unmatched = 0;
  const agentRow = (id) => {
    const key = id ? String(id) : '';
    const row = byAgent.get(key) || { agentId: key || null, name: agentName(id), contacts: 0, withOpportunity: 0, advanced: 0, closed: 0, won: 0, lost: 0, open: 0, wonValue: 0, discarded: 0, campaigns: {} };
    byAgent.set(key, row);
    return row;
  };

  const blank = (id, name) => ({
    campaignId: id,
    campaignName: name || null,
    contacts: 0,
    withOpportunity: 0,
    won: 0,
    lost: 0,
    open: 0,
    abandoned: 0,
    wonValue: 0,
    openValue: 0,
    stages: {},
    discarded: 0,
    discardedBy: {},
    adsets: {},
    ads: {},
    dailyMap: new Map(),
  });

  contacts.forEach((c) => {
    const at = readAttribution(c);
    const id = at.campaignId || (at.campaignName ? `name:${at.campaignName}` : null);
    const list = oppsByContact.get(String(c.id)) || [];
    const cDay = dayKeyTZ(c.dateAdded || c.createdAt);
    bumpDay(dailyAll, cDay, 'contacts');
    const assigned = c.assignedTo || (list.find((o) => o.assignedTo) || {}).assignedTo || null;
    const discard = discardTagOf(c);
    const ag = agentRow(assigned);
    ag.contacts += 1;
    if (discard) ag.discarded += 1;
    if (list.length) ag.withOpportunity += 1;

    let lastStage = null;
    let lastStatus = null;
    let lastValue = 0;
    let level = null; // o ponto mais alto que alguma oportunidade do contato alcançou
    const oppSummary = [];
    list.forEach((o) => {
      const status = String(o.status || '').toLowerCase();
      const value = Number(o.monetaryValue || 0) || 0;
      const stage = stageMap.get(String(o.pipelineStageId)) || null;
      const lv = stageLevel(stage ? stage.name : '', status, rules);
      if (lv === 'closed') level = 'closed';
      else if (lv === 'advanced' && level !== 'closed') level = 'advanced';
      const byName = stage ? stageLevel(stage.name, '', rules) : null;
      if (byName) stageHits[byName].add(stage.name);
      lastStage = stage ? stage.name : lastStage;
      lastStatus = status || lastStatus;
      lastValue += value;
      oppSummary.push({ name: o.name || null, stage: stage ? stage.name : 'Sem etapa', pipeline: stage ? stage.pipeline : null, status, value });
      if (status === 'won') {
        ag.won += 1;
        ag.wonValue += value;
      } else if (status === 'lost') ag.lost += 1;
      else if (status !== 'abandoned') ag.open += 1;
    });
    // "Fechou" também conta como "avançou": o funil é cumulativo.
    if (level) ag.advanced += 1;
    if (level === 'closed') ag.closed += 1;

    const name = [c.firstName, c.lastName].filter(Boolean).join(' ') || c.contactName || c.name || c.email || c.phone || 'Contato';
    if (leads.length < 1000) {
      leads.push({
        id: c.id,
        name,
        dateAdded: c.dateAdded || c.createdAt || null,
        campaignId: at.campaignId,
        campaignName: at.campaignName,
        agentId: assigned ? String(assigned) : null,
        agent: agentName(assigned),
        stage: lastStage,
        status: discard ? 'discarded' : lastStatus,
        discardTag: discard,
        tags: Array.isArray(c.tags) ? c.tags.slice(0, 12) : [],
        opps: oppSummary,
        hasOpp: list.length > 0,
        advanced: Boolean(level),
        closed: level === 'closed',
        won: list.some((o) => String(o.status || '').toLowerCase() === 'won'),
        lost: list.some((o) => String(o.status || '').toLowerCase() === 'lost'),
        phone: c.phone ? String(c.phone).replace(/^(.*)(\d{4})$/, (m, a, b) => a.replace(/\d/g, '•') + b) : null,
        value: lastValue,
        url: `${appUrl()}/v2/location/${locationId()}/contacts/detail/${c.id}`,
      });
    }

    if (!id) {
      unmatched += 1;
      return;
    }
    matched += 1;
    const row = byCampaign.get(id) || blank(at.campaignId, at.campaignName);
    row.contacts += 1;
    bumpDay(row.dailyMap, cDay, 'contacts');
    list.forEach((o) => bumpDay(row.dailyMap, dayKeyTZ(o.createdAt || o.dateAdded), 'pipeline'));
    if (discard) {
      row.discarded += 1;
      row.discardedBy[discard] = (row.discardedBy[discard] || 0) + 1;
    }
    if (at.adsetId) row.adsets[at.adsetId] = (row.adsets[at.adsetId] || 0) + 1;
    if (at.adId) row.ads[at.adId] = (row.ads[at.adId] || 0) + 1;
    const agKey = assigned ? String(assigned) : '';
    const ac = ag.campaigns[id] || { campaignId: at.campaignId, contacts: 0, won: 0 };
    ac.contacts += 1;
    ag.campaigns[id] = ac;
    row.agents = row.agents || {};
    const ra = row.agents[agKey] || { name: agentName(assigned), contacts: 0, withOpportunity: 0, won: 0, wonValue: 0, discarded: 0 };
    ra.contacts += 1;
    if (discard) ra.discarded += 1;
    if (list.length) ra.withOpportunity += 1;

    if (list.length) row.withOpportunity += 1;
    list.forEach((o) => {
      const status = String(o.status || '').toLowerCase();
      const value = Number(o.monetaryValue || 0) || 0;
      if (status === 'won') {
        row.won += 1;
        row.wonValue += value;
        ra.won += 1;
        ra.wonValue += value;
        ac.won += 1;
      } else if (status === 'lost') row.lost += 1;
      else if (status === 'abandoned') row.abandoned += 1;
      else {
        row.open += 1;
        row.openValue += value;
      }
      const stage = stageMap.get(String(o.pipelineStageId)) || null;
      const label = stage ? stage.name : 'Sem etapa';
      row.stages[label] = (row.stages[label] || 0) + 1;
      stageTotals.set(label, (stageTotals.get(label) || 0) + 1);
    });
    row.agents[agKey] = ra;
    byCampaign.set(id, row);
  });

  // Pipeline da conta inteira por dia = toda oportunidade criada no período
  // (independente da campanha do contato).
  opps.forEach((o) => bumpDay(dailyAll, dayKeyTZ(o.createdAt || o.dateAdded), 'pipeline'));
  // "Desde o início" parte do primeiro dia com dado na conta, não de 2020.
  const fromStart = !(period && period.time_range) && period && period.date_preset === 'maximum';
  const daySince = fromStart ? [...dailyAll.keys()].sort()[0] : range.since.slice(0, 10);
  const dailyArr = (m) => fillDaily(m, daySince, range.until.slice(0, 10), dayKeyTZ(new Date()));

  const stageOrder = [...stageMap.values()].sort((a, b) => a.order - b.order).map((s) => s.name);
  leads.sort((a, b) => (a.dateAdded < b.dateAdded ? 1 : -1));
  const value = {
    range,
    campaigns: [...byCampaign.values()]
      .map((r) => {
        r.daily = dailyArr(r.dailyMap || new Map());
        delete r.dailyMap;
        return r;
      })
      .sort((a, b) => b.contacts - a.contacts),
    daily: dailyArr(dailyAll),
    agents: [...byAgent.values()].sort((a, b) => b.contacts - a.contacts),
    leads,
    stageOrder: [...new Set(stageOrder)],
    discardTags: discardTags(),
    // Quais etapas reais da conta caíram em cada degrau — a aba mostra isso
    // para quem quiser conferir a regra.
    stageBuckets: {
      advanced: [...stageHits.advanced],
      closed: [...stageHits.closed],
      unmatched: [...new Set(stageOrder)].filter((n) => !stageLevel(n, '', rules)),
    },
    totals: {
      contacts: contacts.length,
      matched,
      unmatched,
      discarded: contacts.filter((c) => discardTagOf(c)).length,
      opportunities: opps.length,
    },
  };
  cache.set(key, { at: Date.now(), value });
  return value;
}

// Amostra crua da atribuição, para conferir os nomes dos campos na conta real.
export async function crmDebug(period) {
  const range = resolveRange(period);
  const contacts = await searchContacts(range);
  const userMap = await users();
  return {
    range,
    total: contacts.length,
    users: { known: userMap.size, error: usersLastError, sample: [...userMap.entries()].slice(0, 5) },
    samples: contacts.slice(0, 5).map((c) => ({
      id: c.id,
      dateAdded: c.dateAdded || c.createdAt,
      source: c.source,
      tags: c.tags,
      assignedTo: c.assignedTo,
      attributions: attributionList(c),
      parsed: readAttribution(c),
    })),
  };
}

export { GhlError };
