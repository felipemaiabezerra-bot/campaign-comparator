// Camada de acesso à Graph API da Meta.
// Roda SÓ no servidor: o token nunca é enviado ao navegador.

import { AsyncLocalStorage } from 'node:async_hooks';

const VERSION = process.env.META_GRAPH_VERSION || 'v23.0';
const BASE = 'https://graph.facebook.com';

// ---------- orçamento de tempo ----------
// A função da Vercel é cortada aos 60 s (`maxDuration` na rota). Uma consulta
// larga — todos os criativos, desde o início — faz muitas chamadas em sequência
// e pode passar disso. Em vez de ser cortada no meio e devolver erro de
// conexão, cada pedido carrega um prazo: quando ele está acabando, o painel
// para de paginar e de buscar miniatura e devolve o que já tem.
// O prazo fica num AsyncLocalStorage, não numa variável do módulo, porque a
// mesma instância atende vários pedidos ao mesmo tempo.
const BUDGET = new AsyncLocalStorage();
const BUDGET_MS = Number(process.env.META_BUDGET_MS || 45000);
const CALL_TIMEOUT_MS = Number(process.env.META_CALL_TIMEOUT_MS || 15000);

function withBudget(fn, ms) {
  return BUDGET.run({ deadline: Date.now() + (ms || BUDGET_MS) }, fn);
}
// Quanto sobra do prazo. Sem prazo definido (testes, cron), não limita.
function timeLeft() {
  const s = BUDGET.getStore();
  return s ? s.deadline - Date.now() : Infinity;
}
// Verdadeiro quando não sobra tempo nem para mais uma chamada com folga.
function outOfTime(reserve = 4000) {
  return timeLeft() <= reserve;
}
export const __budget = { withBudget, timeLeft, outOfTime };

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

async function graphGet(path, params, tokenOverride) {
  if (!isConfigured()) {
    throw new MetaError('server_not_connected', 'Faltam as variáveis META_ACCESS_TOKEN e META_AD_ACCOUNT_ID.');
  }
  const url = new URL(`${BASE}/${VERSION}/${path}`);
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    url.searchParams.set(k, Array.isArray(v) ? v.join(',') : String(v));
  });
  url.searchParams.set('access_token', tokenOverride || token());

  // Corta a chamada antes que a plataforma corte a função inteira: o que vale
  // é devolver erro nomeado (ou o que já se tem) em vez de morrer no meio.
  const left = timeLeft();
  const budgetMs = Math.max(2000, Math.min(CALL_TIMEOUT_MS, left === Infinity ? CALL_TIMEOUT_MS : left - 1000));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), budgetMs);

  let res;
  try {
    res = await fetch(url.toString(), { cache: 'no-store', signal: ctrl.signal });
  } catch (e) {
    if (e && (e.name === 'AbortError' || e.code === 'ABORT_ERR')) {
      throw new MetaError('timeout', 'A Graph API demorou demais para responder.', true);
    }
    throw new MetaError('server_unavailable', 'Não foi possível falar com a Graph API.', true);
  } finally {
    clearTimeout(timer);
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
    // Sem tempo para outra página: devolve o que já veio em vez de estourar.
    if (!next || !page.paging.next || guard >= 11 || outOfTime(6000)) break;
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

// ---------- criativos ----------
//
// Junta duas consultas: a lista de anúncios com o criativo de cada um (tipo,
// miniatura, id do vídeo) e os insights por anúncio com as métricas de vídeo.
// Depois agrupa por criativo: o mesmo vídeo rodando em três anúncios vira uma
// linha só, com o gasto e os leads somados. É isso que responde "qual criativo
// entrega mais", em vez de "qual anúncio".

const VIDEO_FIELDS = [
  'video_play_actions',
  'video_thruplay_watched_actions',
  'video_p25_watched_actions',
  'video_p50_watched_actions',
  'video_p75_watched_actions',
  'video_p100_watched_actions',
  'video_avg_time_watched_actions',
];

function firstVal(arr) {
  if (!Array.isArray(arr) || !arr.length) return 0;
  const v = arr.find((x) => x.action_type === 'video_view') || arr[0];
  return Number(v && v.value) || 0;
}
function actionVal(row, type) {
  const a = Array.isArray(row.actions) ? row.actions.find((x) => x.action_type === type) : null;
  return Number(a && a.value) || 0;
}

// Onde mais a miniatura pode estar, quando o criativo não traz thumbnail_url:
//   - imagem guardada por hash (image_hash, link_data.image_hash, asset_feed_spec.images[].hash)
//   - vídeo em object_story_spec.video_data (video_id + image_url/image_hash da capa)
//   - Advantage+ com vários ativos em asset_feed_spec.videos[] / images[]
//   - a própria publicação (effective_object_story_id → full_picture)
function thumbHints(cr) {
  const h = { hashes: [], videos: [], urls: [], story: null };
  const oss = cr.object_story_spec || {};
  const vd = oss.video_data || {};
  const ld = oss.link_data || {};
  const afs = cr.asset_feed_spec || {};
  if (vd.image_url) h.urls.push(vd.image_url);
  if (ld.picture) h.urls.push(ld.picture);
  if (cr.image_hash) h.hashes.push(cr.image_hash);
  if (vd.image_hash) h.hashes.push(vd.image_hash);
  if (ld.image_hash) h.hashes.push(ld.image_hash);
  (afs.images || []).forEach((i) => { if (i && i.hash) h.hashes.push(i.hash); });
  if (vd.video_id) h.videos.push(String(vd.video_id));
  (afs.videos || []).forEach((v) => { if (v && v.thumbnail_url) h.urls.push(v.thumbnail_url); if (v && v.video_id) h.videos.push(String(v.video_id)); });
  if (cr.effective_object_story_id) h.story = String(cr.effective_object_story_id);
  return h;
}

// A Meta batiza criativos como "<texto> 2026-09-11-<32 hex>". O sufixo só atrapalha a leitura.
export function cleanCreativeName(n) {
  return String(n || '').replace(/\s+\d{4}-\d{2}-\d{2}-[0-9a-f]{32}\s*$/i, '').trim() || null;
}

function chunk(arr, n) { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; }

// Preenche `thumbnail` nos grupos que vieram sem. Três buscas em lote, só
// para o que faltou; qualquer falha aqui não derruba a lista — fica sem foto.
async function resolveThumbnails(groups) {
  const missing = groups.filter((g) => !g.thumbnail);
  if (!missing.length) return;

  // a. URLs que já vieram dentro do criativo
  missing.forEach((g) => { if (!g.thumbnail && g._hints.urls.length) g.thumbnail = g._hints.urls[0]; });

  // b. imagens por hash → act_X/adimages?hashes=[...]
  const hashes = [...new Set(missing.filter((g) => !g.thumbnail).flatMap((g) => g._hints.hashes))];
  if (hashes.length && !outOfTime(8000)) {
    const byHash = new Map();
    for (const part of chunk(hashes, 50)) {
      if (outOfTime(6000)) break;
      try {
        const res = await graphGet(`act_${accountId()}/adimages`, { hashes: JSON.stringify(part), fields: 'hash,url,url_128' });
        (res.data || []).forEach((im) => byHash.set(im.hash, im.url || im.url_128));
      } catch (e) { /* segue sem */ }
    }
    missing.forEach((g) => { if (!g.thumbnail) { const hit = g._hints.hashes.find((x) => byHash.get(x)); if (hit) g.thumbnail = byHash.get(hit); } });
  }

  // c. vídeos → /?ids=v1,v2&fields=picture
  const vids = [...new Set(missing.filter((g) => !g.thumbnail).flatMap((g) => [g.video_id, ...g._hints.videos].filter(Boolean)))];
  if (vids.length && !outOfTime(8000)) {
    const byVid = new Map();
    for (const part of chunk(vids, 50)) {
      if (outOfTime(6000)) break;
      try {
        const res = await graphGet('', { ids: part.join(','), fields: 'picture' });
        Object.entries(res || {}).forEach(([id, v]) => { if (v && v.picture) byVid.set(String(id), v.picture); });
      } catch (e) { /* segue sem */ }
    }
    missing.forEach((g) => { if (!g.thumbnail) { const hit = [g.video_id, ...g._hints.videos].filter(Boolean).find((x) => byVid.get(x)); if (hit) g.thumbnail = byVid.get(hit); } });
  }

  // d. a publicação por trás do anúncio → full_picture
  const stories = [...new Set(missing.filter((g) => !g.thumbnail && g._hints.story).map((g) => g._hints.story))];
  if (stories.length && !outOfTime(8000)) {
    const byStory = new Map();
    for (const part of chunk(stories, 50)) {
      if (outOfTime(6000)) break;
      try {
        const res = await graphGet('', { ids: part.join(','), fields: 'full_picture' });
        Object.entries(res || {}).forEach(([id, v]) => { if (v && v.full_picture) byStory.set(String(id), v.full_picture); });
      } catch (e) { /* segue sem */ }
    }
    missing.forEach((g) => { if (!g.thumbnail && g._hints.story && byStory.get(g._hints.story)) g.thumbnail = byStory.get(g._hints.story); });
  }
  groups.forEach((g) => {
    g.thumb_missing = !g.thumbnail;
    // para o player: todos os vídeos que o criativo usa + a publicação (plano B)
    g.video_ids = [...new Set([g.video_id, ...g._hints.videos].filter(Boolean))];
    g.story = g._hints.story || null;
    delete g._hints;
  });
}

async function fetchCreatives(input) {
  const campId = campaignIdFromFiltering(input) || null;
  const time = timeParams(input);

  // 1. anúncios da conta (ou da campanha) com o criativo
  const adsPath = campId ? `${campId}/ads` : `act_${accountId()}/ads`;
  const ads = await graphGetAll(adsPath, {
    fields: 'id,name,effective_status,campaign_id,campaign{name},adset_id,adset{name},' +
      'creative.thumbnail_width(480).thumbnail_height(480){id,name,thumbnail_url,image_url,image_hash,video_id,object_type,body,title,' +
      'effective_object_story_id,object_story_spec,asset_feed_spec}',
    limit: 500,
  });

  // 2. insights por anúncio com as métricas de vídeo
  const params = {
    level: 'ad',
    fields: ['ad_id', 'ad_name', 'campaign_id', 'spend', 'impressions', 'reach', 'frequency', 'clicks', 'inline_link_clicks',
      'ctr', 'cpm', 'actions', 'cost_per_action_type', ...VIDEO_FIELDS].join(','),
    limit: 500,
    ...time,
  };
  if (campId) params.filtering = JSON.stringify([{ field: 'campaign.id', operator: 'IN', value: [campId] }]);
  const ins = await graphGetAll(`act_${accountId()}/insights`, params);
  const byAd = new Map();
  ins.forEach((r) => byAd.set(String(r.ad_id), r));

  // 3. agrupa por criativo
  const groups = new Map();
  ads.forEach((ad) => {
    const cr = ad.creative || {};
    const key = String(cr.id || 'ad:' + ad.id);
    const r = byAd.get(String(ad.id));
    const g = groups.get(key) || (groups.set(key, {
      creative_id: cr.id ? String(cr.id) : null,
      name: cleanCreativeName(cr.name) || ad.name,
      type: (cr.video_id || String(cr.object_type || '').toUpperCase() === 'VIDEO' ||
             (cr.object_story_spec && cr.object_story_spec.video_data) ||
             (cr.asset_feed_spec && Array.isArray(cr.asset_feed_spec.videos) && cr.asset_feed_spec.videos.length)) ? 'video' : 'image',
      thumbnail: cr.thumbnail_url || cr.image_url || null,
      image: cr.image_url || null,
      video_id: cr.video_id ? String(cr.video_id) : null,
      _hints: thumbHints(cr),
      title: cr.title || null,
      body: cr.body || null,
      ads: [],
      campaigns: {},
      spend: 0, impressions: 0, reach: 0, clicks: 0, link_clicks: 0, leads: 0,
      plays: 0, views3s: 0, thruplay: 0, p25: 0, p50: 0, p75: 0, p100: 0, watch_time_sum: 0, watch_time_n: 0,
    }), groups.get(key));
    g.ads.push({ id: String(ad.id), name: ad.name, status: ad.effective_status, campaign_id: ad.campaign_id ? String(ad.campaign_id) : null, adset: ad.adset && ad.adset.name });
    if (ad.campaign_id) g.campaigns[String(ad.campaign_id)] = (ad.campaign && ad.campaign.name) || String(ad.campaign_id);
    if (!r) return;
    const picked = pickResult(r);
    const leads = picked.results && picked.results.values ? Number(picked.results.values[0].value) : 0;
    g.spend += Number(r.spend) || 0;
    g.impressions += Number(r.impressions) || 0;
    g.reach += Number(r.reach) || 0;
    g.clicks += Number(r.clicks) || 0;
    g.link_clicks += Number(r.inline_link_clicks) || 0;
    g.leads += leads;
    g.plays += firstVal(r.video_play_actions);
    g.views3s += actionVal(r, 'video_view');
    g.thruplay += firstVal(r.video_thruplay_watched_actions);
    g.p25 += firstVal(r.video_p25_watched_actions);
    g.p50 += firstVal(r.video_p50_watched_actions);
    g.p75 += firstVal(r.video_p75_watched_actions);
    g.p100 += firstVal(r.video_p100_watched_actions);
    const avg = firstVal(r.video_avg_time_watched_actions);
    if (avg) { g.watch_time_sum += avg * (Number(r.impressions) || 1); g.watch_time_n += Number(r.impressions) || 1; }
  });

  await resolveThumbnails([...groups.values()]);

  return [...groups.values()].map((g) => ({
    ...g,
    active_ads: g.ads.filter((a) => a.status === 'ACTIVE').length,
    campaigns: Object.entries(g.campaigns).map(([id, name]) => ({ id, name })),
    frequency: g.reach ? g.impressions / g.reach : null,
    ctr: g.impressions ? (g.clicks / g.impressions) * 100 : null,
    link_ctr: g.impressions ? (g.link_clicks / g.impressions) * 100 : null,
    cpm: g.impressions ? (g.spend / g.impressions) * 1000 : null,
    cpl: g.leads ? g.spend / g.leads : null,
    avg_watch: g.watch_time_n ? g.watch_time_sum / g.watch_time_n : null,
    // formato que o resto do painel já entende
    amount_spent: g.spend.toFixed(2),
    results: { indicator: 'actions:leadgen.other', values: [{ attribution_windows: ['default'], value: String(g.leads) }] },
    cost_per_result: g.leads ? { value: (g.spend / g.leads).toFixed(2) } : undefined,
  })).filter((g) => g.spend > 0.5 || g.leads > 0)
    .sort((a, b) => b.spend - a.spend);
}

export async function runQuery(input) {
  if (!input || typeof input !== 'object') {
    throw new MetaError('tool_error', 'Pedido inválido.');
  }
  return withBudget(() => runQueryInner(input));
}

async function runQueryInner(input) {
  const fields = input.fields || [];
  if (input.creatives === true || input.level === 'creative') return fetchCreatives(input);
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

// ---------- vídeo para assistir no painel ----------
// O endereço do arquivo (`source`) expira em algumas horas, por isso é pedido
// só na hora do clique e guardado 20 minutos. Se a Meta não entregar o arquivo,
// devolve o link da publicação para abrir no Facebook.
const videoCache = new Map();
const FB = 'https://www.facebook.com';
function absFb(u) { if (!u) return null; return /^https?:\/\//.test(u) ? u : FB + (u.startsWith('/') ? '' : '/') + u; }

let pageTokCache = { at: 0, list: null };
async function pageTokens() {
  if (pageTokCache.list && Date.now() - pageTokCache.at < 30 * 60 * 1000) return pageTokCache.list;
  const r = await graphGet('me/accounts', { fields: 'id,name,access_token', limit: 50 });
  const list = (r.data || []).filter((p) => p.access_token).map((p) => ({ id: String(p.id), name: p.name, token: p.access_token }));
  pageTokCache = { at: Date.now(), list };
  return list;
}

export async function fetchVideoSource(videoId, storyId, adId) {
  const vid = String(videoId || '');
  const story = storyId ? String(storyId) : '';
  const ad = adId ? String(adId) : '';
  if (ad && !/^\d{5,}$/.test(ad)) throw new MetaError('tool_error', 'Anúncio inválido.');
  if (vid && !/^\d{5,}$/.test(vid)) throw new MetaError('tool_error', 'Vídeo inválido.');
  if (story && !/^\d+_\d+$/.test(story)) throw new MetaError('tool_error', 'Publicação inválida.');
  if (!vid && !story && !ad) throw new MetaError('tool_error', 'Vídeo inválido.');
  const key = vid + '|' + story + '|' + ad;
  const hit = videoCache.get(key);
  if (hit && Date.now() - hit.at < 20 * 60 * 1000) return hit.val;

  const why = [];
  const note = (where, e) => { if (e && (e.code === 'needs_reauth' || e.code === 'server_not_connected')) throw e; why.push(where + ': ' + ((e && e.message) || 'sem resposta')); };
  let source = null, permalink = null, picture = null, length = null, title = null;

  // 1. o próprio vídeo
  if (vid) {
    try {
      const v = await graphGet(vid, { fields: 'source,permalink_url,picture,length,title' });
      source = v.source || null; permalink = absFb(v.permalink_url); picture = v.picture || null;
      length = v.length ? Number(v.length) : null; title = v.title || null;
      if (!source) why.push('vídeo: a Meta respondeu sem o campo source');
    } catch (e) { note('vídeo', e); }
  }
  // 1b. vídeo de anúncio pertence à Página: tenta de novo com o token da Página.
  //     O token do usuário do sistema entrega o token de cada Página atribuída a
  //     ele em me/accounts (precisa de pages_show_list). Fica só no servidor.
  if (!source && vid) {
    let pages = [];
    try { pages = await pageTokens(); } catch (e) { note('páginas (me/accounts)', e); }
    if (!pages.length && !why.some((w) => w.startsWith('páginas'))) why.push('páginas: o token não enxerga nenhuma Página (falta atribuir a Página ao usuário do sistema ou a permissão pages_show_list)');
    for (const pg of pages) {
      try {
        const v = await graphGet(vid, { fields: 'source,permalink_url,picture,length' }, pg.token);
        if (v && v.source) { source = v.source; permalink = permalink || absFb(v.permalink_url); picture = picture || v.picture || null; length = length || (v.length ? Number(v.length) : null); break; }
      } catch (e) { if (pages.length === 1) note('vídeo com o token da Página ' + pg.name, e); }
    }
  }
  if (!source) {
    try {
      const perms = await graphGet('me/permissions', {});
      const granted = (perms.data || []).filter((x) => x.status === 'granted').map((x) => x.permission);
      const need = ['pages_show_list', 'pages_read_engagement'].filter((x) => !granted.includes(x));
      why.push('permissões do token: ' + (granted.join(', ') || 'nenhuma') + (need.length ? ' — faltam: ' + need.join(', ') : ''));
    } catch (e) { /* diagnóstico opcional */ }
  }
  // 2. a publicação do anúncio: o anexo de vídeo às vezes traz o arquivo
  if (!source && story) {
    try {
      const p = await graphGet(story, { fields: 'permalink_url,attachments{media,type,url}' });
      permalink = permalink || absFb(p.permalink_url);
      const att = (p.attachments && p.attachments.data) || [];
      const m = att.map((a) => a && a.media).find((x) => x && x.source);
      if (m) source = m.source;
    } catch (e) { note('publicação', e); }
  }
  // 2b. prévia do anúncio: a Meta monta o anúncio inteiro (com o vídeo tocando)
  //     num iframe próprio. Só precisa de ads_read — funciona quando o arquivo
  //     do vídeo é negado. O endereço vale ~24 h.
  let preview = null;
  if (!source && ad) {
    try {
      const r = await graphGet(ad + '/previews', { ad_format: 'MOBILE_FEED_STANDARD' });
      const body = ((r.data || [])[0] || {}).body || '';
      const m = /src=["']([^"']+)["']/.exec(body);
      if (m) preview = m[1].replace(/&amp;/g, '&');
      if (preview && !/^https:\/\/[a-z.]*facebook\.com\//.test(preview)) preview = null;
    } catch (e) { note('prévia do anúncio', e); }
  }
  // 3. sem resposta da Meta, o link ainda pode ser montado a partir dos ids.
  //    Quem administra a página consegue abrir mesmo vídeo de anúncio.
  if (!permalink && vid) permalink = FB + '/watch/?v=' + vid;
  if (!permalink && story) { const [pg, post] = story.split('_'); permalink = FB + '/' + pg + '/posts/' + post; }

  const val = { id: vid || null, source, preview, permalink, picture, length, title, why: (source || preview) ? [] : why };
  // só guarda no cache quando deu certo; falha tenta de novo no próximo clique
  if (source || preview) videoCache.set(key, { at: Date.now(), val });
  if (videoCache.size > 300) for (const [k, x] of videoCache) if (Date.now() - x.at > 20 * 60 * 1000) videoCache.delete(k);
  return val;
}

// ---------- escrita ----------
//
// Lista fechada. Só duas coisas podem ser alteradas por aqui:
//   - status: ACTIVE ou PAUSED, em campanha, conjunto ou anúncio
//   - daily_budget: em campanha ou conjunto, em dólares (vai em centavos)
// Qualquer outro campo é recusado antes de chegar na Meta. Se um dia precisar de
// mais, acrescenta-se aqui, de propósito — não por acidente.

const WRITABLE = {
  campaign: ['status', 'daily_budget'],
  adset: ['status', 'daily_budget'],
  ad: ['status'],
};

async function graphPost(path, params) {
  if (!isConfigured()) {
    throw new MetaError('server_not_connected', 'Faltam as variáveis META_ACCESS_TOKEN e META_AD_ACCOUNT_ID.');
  }
  const body = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    body.set(k, String(v));
  });
  body.set('access_token', token());

  let res;
  try {
    res = await fetch(`${BASE}/${VERSION}/${path}`, { method: 'POST', body, cache: 'no-store' });
  } catch (e) {
    throw new MetaError('server_unavailable', 'Não foi possível falar com a Graph API.', true);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw mapError(json.error || { message: `HTTP ${res.status}` });
  return json;
}

function clearCaches() {
  campaignCache.rows = null;
  campaignCache.at = 0;
  entityCache.clear();
}

/**
 * Lê o estado atual de um objeto — usado antes (para registrar o "de") e depois
 * (para devolver o "para" real, não o que a gente pediu).
 */
export async function readEntity(level, id) {
  const fields = level === 'ad' ? 'id,name,status,effective_status,adset_id' : 'id,name,status,effective_status,daily_budget';
  const r = await graphGet(String(id), { fields });
  return {
    id: String(r.id),
    name: r.name,
    status: r.status,
    effective_status: r.effective_status,
    daily_budget: r.daily_budget != null ? Number(r.daily_budget) / 100 : null,
  };
}

/**
 * Aplica UMA alteração. `change` é { status } ou { daily_budget }.
 * Devolve { before, after } lidos da Meta.
 */
export async function updateEntity(level, id, change) {
  if (!WRITABLE[level]) throw new MetaError('tool_error', `Nível "${level}" não pode ser alterado.`);
  const keys = Object.keys(change || {});
  if (keys.length !== 1) throw new MetaError('tool_error', 'Uma alteração por vez.');
  const field = keys[0];
  if (!WRITABLE[level].includes(field)) {
    throw new MetaError('tool_error', `O campo "${field}" não pode ser alterado por aqui.`);
  }
  if (!/^\d{5,}$/.test(String(id))) throw new MetaError('tool_error', 'ID inválido.');

  const params = {};
  if (field === 'status') {
    const v = String(change.status).toUpperCase();
    if (v !== 'ACTIVE' && v !== 'PAUSED') throw new MetaError('tool_error', 'Status precisa ser ACTIVE ou PAUSED.');
    params.status = v;
  } else {
    const dollars = Number(change.daily_budget);
    if (!Number.isFinite(dollars) || dollars < 1 || dollars > 100000) {
      throw new MetaError('tool_error', 'Orçamento fora do intervalo aceito (US$ 1 a US$ 100.000).');
    }
    params.daily_budget = Math.round(dollars * 100); // a Meta trabalha em centavos
  }

  const before = await readEntity(level, id);
  await graphPost(String(id), params);
  clearCaches();
  const after = await readEntity(level, id);
  return { before, after };
}
