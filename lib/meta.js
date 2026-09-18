// Camada de acesso à Graph API da Meta.
// Roda SÓ no servidor: o token nunca é enviado ao navegador.

const VERSION = process.env.META_GRAPH_VERSION || 'v23.0';
const BASE = 'https://graph.facebook.com';

function accountId() {
  const raw = (process.env.META_AD_ACCOUNT_ID || '').trim();
  return raw.replace(/^act_/, '');
}

function token() {
  return (process.env.META_ACCESS_TOKEN || '').trim();
}

export function isConfigured() {
  return Boolean(token() && accountId());
}

class MetaError extends Error {
  constructor(code, message, retryable = false) {
    super(message);
    this.code = code;
    this.retryable = retryable;
  }
}

function mapError(err) {
  const code = err && err.code;
  const sub = err && err.error_subcode;
  const msg = (err && err.message) || 'Erro desconhecido na Graph API.';
  if (code === 190 || sub === 463 || sub === 467) return new MetaError('needs_reauth', msg);
  if (code === 200 || code === 10 || code === 3) return new MetaError('blocked_by_policy', msg);
  if (code === 4 || code === 17 || code === 32 || code === 613 || code === 80004) {
    return new MetaError('rate_limited', msg, true);
  }
  if (code === 1 || code === 2) return new MetaError('server_unavailable', msg, true);
  return new MetaError('tool_error', msg);
}

async function graphGet(path, params) {
  if (!isConfigured()) {
    throw new MetaError('server_not_connected', 'Faltam as variáveis META_ACCESS_TOKEN e META_AD_ACCOUNT_ID.');
  }
  const url = new URL(`${BASE}/${VERSION}/${path}`);
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    url.searchParams.set(k, Array.isArray(v) ? v.join(',') : String(v));
  });
  url.searchParams.set('access_token', token());

  let res;
  try {
    res = await fetch(url.toString(), { cache: 'no-store' });
  } catch (e) {
    throw new MetaError('server_unavailable', 'Não foi possível falar com a Graph API.', true);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) throw mapError(body.error || { message: `HTTP ${res.status}` });
  return body;
}

// Busca todas as páginas de um endpoint (limite de segurança de 12 páginas).
async function graphGetAll(path, params) {
  const out = [];
  let page = await graphGet(path, params);
  let guard = 0;
  while (page) {
    if (Array.isArray(page.data)) out.push(...page.data);
    const next = page.paging && page.paging.cursors && page.paging.cursors.after;
    if (!next || !page.paging.next || guard >= 11) break;
    guard += 1;
    page = await graphGet(path, { ...params, after: next });
  }
  return out;
}

// ---------- entidades ----------

const campaignCache = { at: 0, rows: null };

async function campaignIndex() {
  if (campaignCache.rows && Date.now() - campaignCache.at < 60_000) return campaignCache.rows;
  const rows = await graphGetAll(`act_${accountId()}/campaigns`, {
    fields: 'id,name,status,effective_status,daily_budget,lifetime_budget,objective,start_time,stop_time,created_time',
    limit: 500,
  });
  const index = new Map();
  rows.forEach((c) => index.set(String(c.id), c));
  campaignCache.rows = index;
  campaignCache.at = Date.now();
  return index;
}

const entityCache = new Map();

// Índice de ad sets ou anúncios de uma campanha, para saber o status (insights não trazem).
async function entityIndex(level, campaignId) {
  if (!campaignId || (level !== 'adset' && level !== 'ad')) return null;
  const key = `${level}:${campaignId}`;
  const hit = entityCache.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.index;
  const fields = level === 'ad' ? 'id,name,effective_status,adset_id' : 'id,name,effective_status';
  const rows = await graphGetAll(`${campaignId}/${level === 'ad' ? 'ads' : 'adsets'}`, { fields, limit: 500 });
  const index = new Map();
  rows.forEach((r) => index.set(String(r.id), r));
  entityCache.set(key, { at: Date.now(), index });
  return index;
}

function money(cents) {
  if (cents === undefined || cents === null) return undefined;
  const n = Number(cents) / 100;
  if (Number.isNaN(n)) return undefined;
  return n.toFixed(2);
}

// ---------- resultados ----------

const RESULT_PRIORITY = [
  'leadgen.other',
  'onsite_conversion.lead_grouped',
  'lead',
  'offsite_conversion.fb_pixel_lead',
  'offsite_conversion.fb_pixel_complete_registration',
  'omni_landing_page_view',
  'landing_page_view',
  'link_click',
  'purchase',
];

function pickResult(row) {
  const actions = Array.isArray(row.actions) ? row.actions : [];
  const costs = Array.isArray(row.cost_per_action_type) ? row.cost_per_action_type : [];
  let chosen = null;
  for (const type of RESULT_PRIORITY) {
    const hit = actions.find((a) => a.action_type === type);
    if (hit && Number(hit.value) > 0) {
      chosen = { type, value: hit.value };
      break;
    }
  }
  if (!chosen) return { results: { indicator: 'actions:leadgen.other', value: 'Not available' }, cost: null };
  const cost = costs.find((c) => c.action_type === chosen.type);
  const spend = Number(row.spend);
  const fallback = Number(chosen.value) > 0 && !Number.isNaN(spend) ? (spend / Number(chosen.value)).toFixed(2) : null;
  return {
    results: {
      indicator: `actions:${chosen.type}`,
      values: [{ attribution_windows: ['default'], value: String(chosen.value) }],
    },
    cost: cost ? String(cost.value) : fallback,
  };
}

// ---------- tradução dos pedidos da página ----------

const LEVEL_KEYS = {
  campaign: { id: 'campaign_id', name: 'campaign_name' },
  adset: { id: 'adset_id', name: 'adset_name' },
  ad: { id: 'ad_id', name: 'ad_name' },
};

const METRIC_MAP = {
  amount_spent: 'spend',
  impressions: 'impressions',
  clicks: 'clicks',
  ctr: 'ctr',
  cpm: 'cpm',
  cpc: 'cpc',
  frequency: 'frequency',
  reach: 'reach',
  results: 'actions',
  cost_per_result: 'cost_per_action_type',
  learning_stage_info: 'learning_stage_info',
};

function insightFields(input) {
  const level = input.level === 'ad_account' ? 'account' : input.level || 'campaign';
  const set = new Set(['spend', 'impressions', 'clicks', 'actions', 'cost_per_action_type']);
  (input.fields || []).forEach((f) => {
    if (METRIC_MAP[f]) set.add(METRIC_MAP[f]);
  });
  const keys = LEVEL_KEYS[level];
  if (keys) {
    set.add(keys.id);
    set.add(keys.name);
  }
  if (level === 'ad') set.add('adset_name');
  return [...set].join(',');
}

function timeParams(input) {
  const out = {};
  if (input.time_range) {
    out.time_range = typeof input.time_range === 'string' ? input.time_range : JSON.stringify(input.time_range);
  } else if (input.date_preset) {
    out.date_preset = input.date_preset;
  }
  if (input.time_increment) out.time_increment = String(input.time_increment);
  return out;
}

function campaignIdFromFiltering(input) {
  const f = (input.filtering || []).find((x) => x.field === 'campaign.id');
  return f && Array.isArray(f.value) ? String(f.value[0]) : null;
}

async function fetchTargeting(input) {
  const campId = campaignIdFromFiltering(input);
  const path = campId ? `${campId}/adsets` : `act_${accountId()}/adsets`;
  const rows = await graphGetAll(path, {
    fields: 'id,name,effective_status,optimization_goal,targeting,daily_budget',
    limit: 200,
  });
  return rows.map((r) => ({
    id: String(r.id),
    name: r.name,
    effective_status: r.effective_status,
    optimization_goal: r.optimization_goal,
    targeting: r.targeting || {},
    daily_budget: money(r.daily_budget),
  }));
}

async function fetchCampaignList(input) {
  const [index, insights] = await Promise.all([
    campaignIndex(),
    graphGetAll(`act_${accountId()}/insights`, {
      level: 'campaign',
      fields: 'campaign_id,campaign_name,spend,actions,cost_per_action_type',
      limit: 500,
      ...timeParams(input),
    }),
  ]);
  const byId = new Map();
  insights.forEach((row) => {
    const picked = pickResult(row);
    byId.set(String(row.campaign_id), {
      id: String(row.campaign_id),
      name: row.campaign_name,
      amount_spent: row.spend,
      results: picked.results,
      cost_per_result: picked.cost ? { value: picked.cost } : undefined,
    });
  });
  const out = [];
  index.forEach((camp, id) => {
    const hit = byId.get(id);
    out.push({
      id,
      name: camp.name,
      effective_status: camp.effective_status || camp.status,
      daily_budget: money(camp.daily_budget),
      amount_spent: hit ? hit.amount_spent : '0',
      results: hit ? hit.results : { indicator: 'actions:leadgen.other', value: 'Not available' },
      cost_per_result: hit ? hit.cost_per_result : undefined,
    });
    byId.delete(id);
  });
  byId.forEach((row) => out.push(row));
  return out;
}

async function fetchInsights(input) {
  const level = input.level === 'ad_account' ? 'account' : input.level || 'campaign';
  const ids = Array.isArray(input.object_ids) ? input.object_ids.filter(Boolean) : [];
  const params = {
    fields: insightFields(input),
    limit: 500,
    ...timeParams(input),
  };
  if (level !== 'account') params.level = level;
  if (input.breakdowns && input.breakdowns.length) params.breakdowns = input.breakdowns.join(',');

  let path;
  if (ids.length === 1) {
    path = `${ids[0]}/insights`;
  } else {
    path = `act_${accountId()}/insights`;
    const filtering = [...(input.filtering || [])];
    if (ids.length > 1) filtering.push({ field: `${level}.id`, operator: 'IN', value: ids });
    if (filtering.length) params.filtering = JSON.stringify(filtering);
  }

  const rows = await graphGetAll(path, params);
  const keys = LEVEL_KEYS[level];
  const index = level === 'campaign' ? await campaignIndex() : null;
  const childIndex =
    level === 'adset' || level === 'ad'
      ? await entityIndex(level, campaignIdFromFiltering(input) || (ids.length === 1 ? ids[0] : null)).catch(() => null)
      : null;

  return rows.map((row) => {
    const picked = pickResult(row);
    const id = keys ? row[keys.id] : undefined;
    const meta = index && id ? index.get(String(id)) : null;
    const out = {
      id: id ? String(id) : undefined,
      name: keys ? row[keys.name] : undefined,
      amount_spent: row.spend,
      impressions: row.impressions,
      clicks: row.clicks,
      ctr: row.ctr,
      cpm: row.cpm,
      cpc: row.cpc,
      frequency: row.frequency,
      reach: row.reach,
      date_start: row.date_start,
      date_stop: row.date_stop,
      results: picked.results,
      cost_per_result: picked.cost ? { value: picked.cost } : undefined,
    };
    if (row.adset_name) out.adset_name = row.adset_name;
    if (row.learning_stage_info) out.learning_stage_info = row.learning_stage_info;
    if (row.adset_id) out.adset_id = String(row.adset_id);
    ['region', 'country', 'publisher_platform', 'platform_position', 'age', 'gender', 'device_platform', 'impression_device'].forEach((b) => {
      if (row[b] !== undefined) out[b] = row[b];
    });
    if (childIndex && id) {
      const child = childIndex.get(String(id));
      if (child) {
        out.effective_status = child.effective_status;
        if (!out.name) out.name = child.name;
        if (level === 'ad' && child.adset_id && !out.adset_id) out.adset_id = String(child.adset_id);
      }
    }
    if (meta) {
      out.effective_status = meta.effective_status || meta.status;
      if (meta.daily_budget) out.daily_budget = money(meta.daily_budget);
      if (meta.objective) out.objective = meta.objective;
      if (meta.start_time) out.start_time = meta.start_time;
      if (meta.stop_time) out.stop_time = meta.stop_time;
      if (!out.name) out.name = meta.name;
    }
    return out;
  });
}

export async function runQuery(input) {
  if (!input || typeof input !== 'object') {
    throw new MetaError('tool_error', 'Pedido inválido.');
  }
  const fields = input.fields || [];
  if (fields.includes('targeting')) return fetchTargeting(input);

  const isCampaignList =
    (input.level || 'campaign') === 'campaign' &&
    !(input.object_ids && input.object_ids.length) &&
    !(input.breakdowns && input.breakdowns.length) &&
    !input.time_increment &&
    fields.includes('effective_status') &&
    fields.includes('name');

  if (isCampaignList) return fetchCampaignList(input);
  return fetchInsights(input);
}

export { MetaError };
