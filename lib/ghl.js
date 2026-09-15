// Camada de acesso ao GoHighLevel (LeadConnector API v2).
// Roda SÓ no servidor: o token nunca é enviado ao navegador.

const BASE = 'https://services.leadconnectorhq.com';
const API_VERSION = '2021-07-28';

function token() {
  return (process.env.GHL_API_TOKEN || '').trim();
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

async function call(path, { method = 'GET', body, query } = {}) {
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
      headers: {
        Authorization: `Bearer ${token()}`,
        Version: API_VERSION,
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

export async function crmSummary(period) {
  const range = resolveRange(period);
  const key = cacheKey(range);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.value;

  const [contacts, opps, stageMap] = await Promise.all([
    searchContacts(range),
    searchOpportunities(range).catch(() => []),
    pipelines(),
  ]);

  const oppsByContact = new Map();
  opps.forEach((o) => {
    const cid = String(o.contactId || (o.contact && o.contact.id) || '');
    if (!cid) return;
    const list = oppsByContact.get(cid) || [];
    list.push(o);
    oppsByContact.set(cid, list);
  });

  const byCampaign = new Map();
  const stageTotals = new Map();
  let matched = 0;
  let unmatched = 0;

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
    adsets: {},
    ads: {},
  });

  contacts.forEach((c) => {
    const at = readAttribution(c);
    const id = at.campaignId || (at.campaignName ? `name:${at.campaignName}` : null);
    if (!id) {
      unmatched += 1;
      return;
    }
    matched += 1;
    const row = byCampaign.get(id) || blank(at.campaignId, at.campaignName);
    row.contacts += 1;
    if (at.adsetId) row.adsets[at.adsetId] = (row.adsets[at.adsetId] || 0) + 1;
    if (at.adId) row.ads[at.adId] = (row.ads[at.adId] || 0) + 1;

    const list = oppsByContact.get(String(c.id)) || [];
    if (list.length) row.withOpportunity += 1;
    list.forEach((o) => {
      const status = String(o.status || '').toLowerCase();
      const value = Number(o.monetaryValue || 0) || 0;
      if (status === 'won') {
        row.won += 1;
        row.wonValue += value;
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
    byCampaign.set(id, row);
  });

  const stageOrder = [...stageMap.values()].sort((a, b) => a.order - b.order).map((s) => s.name);
  const value = {
    range,
    campaigns: [...byCampaign.values()].sort((a, b) => b.contacts - a.contacts),
    stageOrder: [...new Set(stageOrder)],
    totals: {
      contacts: contacts.length,
      matched,
      unmatched,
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
  return {
    range,
    total: contacts.length,
    samples: contacts.slice(0, 5).map((c) => ({
      id: c.id,
      dateAdded: c.dateAdded || c.createdAt,
      source: c.source,
      attributions: attributionList(c),
      parsed: readAttribution(c),
    })),
  };
}

export { GhlError };
