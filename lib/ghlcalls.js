// Acesso às ligações do GoHighLevel.
//
// Por que este arquivo existe separado de lib/ghl.js: a API pública do GHL
// NÃO tem endpoint de ligações. O pedido "um endpoint de chamadas" está aberto
// no fórum de ideias desde 2023 e não foi atendido. O que existe é a exportação
// de mensagens por localização, e uma ligação é uma mensagem de canal "Call":
//
//   GET /conversations/messages/export?locationId=…&channel=Call
//       &startDate=…&endDate=…&sortBy=createdAt&sortOrder=asc&limit=1000
//
// Isso resolve o dia inteiro em uma ou duas requisições. O caminho alternativo
// — varrer conversas e pedir as mensagens de cada uma — custaria umas 200
// requisições por dia e não cabe no tempo de uma função da Vercel.
//
// Duas coisas a documentação do GHL NÃO diz, e por isso são negociadas aqui em
// tempo de execução em vez de chutadas:
//   1. qual valor do cabeçalho Version vale hoje (a doc antiga diz 2021-04-15,
//      a atual diz v3);
//   2. em que formato startDate/endDate são aceitos (a doc diz "date" e para aí).
// A negociação acontece uma vez por processo e fica em cache.
//
// Roda SÓ no servidor: o token nunca é enviado ao navegador.

import { ghlGet, ghlUsers, ghlConfigured, GhlError } from './ghl.js';

const EXPORT_PATH = '/conversations/messages/export';
const PAGE = Number(process.env.GHL_CALLS_PAGE || 1000);
const PAGE_GUARD = Number(process.env.GHL_CALLS_MAX_PAGES || 12);
const CALL_TIMEOUT_MS = Number(process.env.GHL_CALL_TIMEOUT_MS || 20000);

// Ordem de tentativa. A primeira que responder vira a escolhida do processo.
const VERSIONS = (process.env.GHL_EXPORT_VERSION || 'v3,2021-04-15,2021-07-28')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const DATE_FORMATS = ['iso', 'epoch_ms', 'date_only'];

export const TZ = process.env.REPORT_TZ || 'America/New_York';

// ---------- fuso ----------
//
// Tudo que a Andreia pergunta ("as ligações de hoje") é em horário de
// Massachusetts, e a API devolve UTC. Estas três funções são a fronteira.

function parts(d, tz) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const out = {};
  for (const p of fmt.formatToParts(d)) if (p.type !== 'literal') out[p.type] = p.value;
  // Node já devolveu '24' para meia-noite em algumas versões.
  if (out.hour === '24') out.hour = '00';
  return out;
}

export function tzDayKey(date, tz = TZ) {
  const p = parts(new Date(date), tz);
  return `${p.year}-${p.month}-${p.day}`;
}

export function tzHour(date, tz = TZ) {
  return Number(parts(new Date(date), tz).hour);
}

export function tzWeekday(dateKey, tz = TZ) {
  // 0 = domingo. Usa o meio-dia local para não tropeçar na troca de horário.
  const { sinceMs } = tzDayRange(dateKey, tz);
  return new Date(sinceMs + 12 * 3600 * 1000).getUTCDay();
}

function offsetMs(instantMs, tz) {
  const p = parts(new Date(instantMs), tz);
  const asIfUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return asIfUtc - Math.floor(instantMs / 1000) * 1000;
}

// Instantes UTC que delimitam um dia local. Calcula o deslocamento ao meio-dia
// (longe das bordas de horário de verão) e corrige uma vez no próprio limite,
// que é o caso dos dois dias do ano em que o relógio muda.
export function tzDayRange(dateKey, tz = TZ) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || ''));
  if (!m) throw new GhlError('bad_date', `Data inválida: ${dateKey}`);
  const [, y, mo, d] = m.map(Number);
  const noon = Date.UTC(y, mo - 1, d, 12, 0, 0);
  let since = Date.UTC(y, mo - 1, d, 0, 0, 0) - offsetMs(noon, tz);
  since = Date.UTC(y, mo - 1, d, 0, 0, 0) - offsetMs(since, tz);
  let until = Date.UTC(y, mo - 1, d, 23, 59, 59) - offsetMs(noon, tz);
  until = Date.UTC(y, mo - 1, d, 23, 59, 59) - offsetMs(until, tz);
  return { sinceMs: since, untilMs: until + 999 };
}

export function todayKey(tz = TZ) {
  return tzDayKey(Date.now(), tz);
}

export function shiftDay(dateKey, days) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || ''));
  if (!m) return dateKey;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// ---------- negociação de versão e formato de data ----------

let chosen = null; // { version, dateFormat }

function dateParam(ms, format, endOfDay) {
  if (format === 'epoch_ms') return String(ms);
  if (format === 'date_only') return new Date(ms).toISOString().slice(0, 10);
  return new Date(ms).toISOString();
}

async function page({ sinceMs, untilMs, cursor, version, dateFormat, signal }) {
  return ghlGet(EXPORT_PATH, {
    version,
    signal,
    query: {
      locationId: (process.env.GHL_LOCATION_ID || '').trim(),
      channel: 'Call',
      limit: PAGE,
      sortBy: 'createdAt',
      sortOrder: 'asc',
      startDate: dateParam(sinceMs, dateFormat, false),
      endDate: dateParam(untilMs, dateFormat, true),
      cursor,
    },
  });
}

function ts(msg) {
  const v = msg && (msg.dateAdded || msg.dateUpdated || msg.createdAt);
  const t = v == null ? NaN : typeof v === 'number' ? v : Date.parse(v);
  return Number.isFinite(t) ? t : NaN;
}

// O filtro de data é opcional na doc, e um parâmetro que a API não entende ela
// simplesmente ignora — devolvendo a localização inteira como se estivesse
// certo. Esta é a checagem que impede o relatório de mostrar número errado com
// cara de número certo: pedimos em ordem crescente, então a primeira mensagem
// da primeira página tem de cair dentro da janela.
function filterHonored(msgs, sinceMs) {
  if (!msgs.length) return true;
  const first = ts(msgs[0]);
  if (!Number.isFinite(first)) return true;
  return first >= sinceMs - 36 * 3600 * 1000;
}

// Devolve { conf, firstPage } — a primeira página vem junto porque a
// negociação já precisou buscá-la para saber se a combinação serve. Jogar fora
// custaria uma requisição de até 1000 registros por relatório, à toa.
// Quando a combinação já está em cache, firstPage vem null e quem chama busca.
async function negotiate({ sinceMs, untilMs, signal }) {
  if (chosen) return { conf: chosen, firstPage: null };
  const errors = [];
  for (const version of VERSIONS) {
    for (const dateFormat of DATE_FORMATS) {
      try {
        const data = await page({ sinceMs, untilMs, version, dateFormat, signal });
        const msgs = data.messages || [];
        if (!filterHonored(msgs, sinceMs)) {
          errors.push(`${version}/${dateFormat}: filtro de data ignorado`);
          continue;
        }
        chosen = { version, dateFormat };
        return { conf: chosen, firstPage: data };
      } catch (e) {
        errors.push(`${version}/${dateFormat}: ${e.code || 'erro'} ${e.message || ''}`.trim());
        // Token sem permissão não melhora trocando de versão.
        if (e.code === 'ghl_unauthorized') throw e;
        if (e.code === 'ghl_rate_limited') throw e;
      }
    }
  }
  throw new GhlError(
    'ghl_calls_unsupported',
    'A exportação de mensagens do GoHighLevel não respondeu em nenhuma combinação conhecida. Detalhes: ' + errors.join(' · '),
  );
}

export function resetNegotiation() {
  chosen = null;
}

// ---------- busca ----------

export function callsConfigured() {
  return ghlConfigured();
}

/**
 * Ligações de um dia local (ET por padrão).
 * Devolve { dateKey, calls, total, pages, truncated, version, dateFormat }.
 * `truncated` true = o tempo acabou antes do fim da paginação; os números são
 * um piso, não o total. Quem mostra tem de dizer isso.
 */
export async function fetchDayCalls(dateKey, { deadline, tz = TZ, sample = 0 } = {}) {
  const rawSample = [];
  const { sinceMs, untilMs } = tzDayRange(dateKey, tz);
  const left = () => (deadline ? deadline - Date.now() : Infinity);

  const ctrl = new AbortController();
  const budget = Math.max(2000, Math.min(CALL_TIMEOUT_MS, left() === Infinity ? CALL_TIMEOUT_MS : left() - 500));
  const timer = setTimeout(() => ctrl.abort(), budget);
  let conf;
  let pending;
  try {
    const neg = await negotiate({ sinceMs, untilMs, signal: ctrl.signal });
    conf = neg.conf;
    pending = neg.firstPage;
  } finally {
    clearTimeout(timer);
  }

  const calls = [];
  let cursor;
  let pages = 0;
  let total = null;
  let truncated = false;

  while (pages < PAGE_GUARD) {
    let data;
    if (pending) {
      data = pending;
      pending = null;
    } else {
      if (left() <= 3000) {
        truncated = true;
        break;
      }
      const c2 = new AbortController();
      const b2 = Math.max(2000, Math.min(CALL_TIMEOUT_MS, left() === Infinity ? CALL_TIMEOUT_MS : left() - 500));
      const t2 = setTimeout(() => c2.abort(), b2);
      try {
        data = await page({ sinceMs, untilMs, cursor, ...conf, signal: c2.signal });
      } catch (e) {
        if (e && (e.name === 'AbortError' || e.code === 'ABORT_ERR')) {
          truncated = true;
          break;
        }
        throw e;
      } finally {
        clearTimeout(t2);
      }
    }
    pages += 1;
    if (total == null && typeof data.total === 'number') total = data.total;
    const msgs = data.messages || [];
    for (const m of msgs) {
      const t = ts(m);
      // Cinto de segurança: mesmo com o filtro aceito, só entra o que cai
      // dentro da janela do dia local.
      if (!Number.isFinite(t) || t < sinceMs || t > untilMs) continue;
      if (rawSample.length < sample) rawSample.push(m);
      calls.push(normalize(m, tz));
    }
    cursor = data.nextCursor || null;
    if (!cursor || !msgs.length) break;
    if (pages >= PAGE_GUARD) truncated = true;
  }

  return { dateKey, tz, calls, total, pages, truncated, rawSample, version: conf.version, dateFormat: conf.dateFormat };
}

// `meta` chegou como objeto na documentação, mas a API pode devolver string
// JSON. Um `meta` string faria meta.callDuration virar undefined em silêncio —
// e o relatório mostraria o dia inteiro sem duração sem dizer por quê.
export function parseMeta(raw) {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  if (typeof raw === 'string') {
    try {
      const o = JSON.parse(raw);
      return o && typeof o === 'object' ? o : {};
    } catch (e) {
      return {};
    }
  }
  return {};
}

// A duração aparece com nomes diferentes conforme a versão e a rota. Em vez de
// apostar num, lemos todos os que já foram vistos na documentação do GHL, em
// ordem de preferência. DURATION_PATHS também alimenta o diagnóstico, que
// conta quantas ligações têm cada um — é assim que se descobre o nome certo
// sem adivinhar.
export const DURATION_PATHS = [
  (m, meta) => meta.callDuration,
  (m, meta) => meta.duration,
  (m, meta) => meta.call && meta.call.duration,
  (m, meta) => meta.callDurationSeconds,
  (m) => m.duration,
  (m) => m.callDuration,
];

const STATUS_PATHS = [
  (m, meta) => meta.callStatus,
  (m, meta) => meta.call && meta.call.status,
  (m) => m.status,
];

function firstNumber(m, meta, paths) {
  for (const get of paths) {
    let v;
    try {
      v = get(m, meta);
    } catch (e) {
      v = undefined;
    }
    if (v == null || v === '') continue;
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) return n;
  }
  return null;
}

function firstString(m, meta, paths) {
  for (const get of paths) {
    let v;
    try {
      v = get(m, meta);
    } catch (e) {
      v = undefined;
    }
    if (v == null || v === '') continue;
    if (typeof v === 'string' || typeof v === 'number') return String(v).toLowerCase();
  }
  return null;
}

function normalize(m, tz) {
  const meta = parseMeta(m.meta);
  const dur = firstNumber(m, meta, DURATION_PATHS);
  return {
    id: m.id || null,
    at: new Date(ts(m)).toISOString(),
    hour: tzHour(ts(m), tz),
    contactId: m.contactId || null,
    conversationId: m.conversationId || null,
    userId: m.userId ? String(m.userId) : null,
    direction: String(m.direction || '').toLowerCase() === 'inbound' ? 'inbound' : 'outbound',
    status: firstString(m, meta, STATUS_PATHS),
    seconds: dur == null ? null : Math.round(dur),
  };
}

/** Mapa userId -> nome do atendente. Falha silenciosa: nome vira o id. */
export async function agentNames() {
  try {
    const map = await ghlUsers();
    const out = {};
    for (const [k, v] of map.entries()) out[String(k)] = v;
    return out;
  } catch (e) {
    return {};
  }
}

/**
 * Diagnóstico. É a PRIMEIRA coisa a rodar depois do deploy: diz, com dado real,
 * se o token alcança as ligações — sem construir nada em cima de suposição.
 * Não devolve nome, telefone nem corpo de mensagem: só o que é preciso para
 * saber se o caminho funciona.
 */
export async function probeCalls({ dateKey, tz = TZ, deadline } = {}) {
  const key = dateKey || shiftDay(todayKey(tz), -1);
  const out = { dateKey: key, tz, configured: callsConfigured(), versionsTried: VERSIONS, ok: false };
  if (!out.configured) {
    out.error = { code: 'ghl_not_configured', message: 'Faltam GHL_API_TOKEN e GHL_LOCATION_ID no servidor.' };
    return out;
  }
  resetNegotiation();
  try {
    const r = await fetchDayCalls(key, { deadline, tz, sample: 40 });
    const withUser = r.calls.filter((c) => c.userId).length;
    const withSeconds = r.calls.filter((c) => c.seconds != null).length;

    // Forma real do que a API devolveu. Só NOMES de campo e contagens —
    // nenhum valor, para não trazer telefone, nome ou corpo de mensagem.
    if (r.rawSample.length) {
      const metaTypes = new Set();
      const metaKeys = new Set();
      const topKeys = new Set();
      const hits = DURATION_PATHS.map(() => 0);
      for (const m of r.rawSample) {
        Object.keys(m || {}).forEach((k) => topKeys.add(k));
        metaTypes.add(m && m.meta == null ? 'ausente' : typeof m.meta);
        const meta = parseMeta(m && m.meta);
        Object.keys(meta).forEach((k) => metaKeys.add(k));
        DURATION_PATHS.forEach((get, i) => {
          let v;
          try {
            v = get(m, meta);
          } catch (e) {
            v = undefined;
          }
          if (v != null && v !== '' && Number.isFinite(Number(v))) hits[i] += 1;
        });
      }
      out.shape = {
        amostra: r.rawSample.length,
        metaTipo: [...metaTypes].join(', '),
        metaCampos: [...metaKeys].sort(),
        campos: [...topKeys].sort(),
        duracaoPorCaminho: ['meta.callDuration', 'meta.duration', 'meta.call.duration', 'meta.callDurationSeconds', 'duration', 'callDuration']
          .map((name, i) => `${name}: ${hits[i]}`)
          .join(' · '),
      };

      // Se a exportação não traz duração, a pergunta que resta é se a rota de
      // UMA mensagem traz. Uma requisição responde, e decide se vale buscar
      // detalhe por ligação ou se a duração não existe nesta API.
      if (!withSeconds) {
        const one = r.rawSample.find((m) => m && m.id);
        if (one && Date.now() < (deadline || Infinity) - 5000) {
          try {
            const det = await ghlGet(`/conversations/messages/${encodeURIComponent(one.id)}`, { version: chosen && chosen.version });
            const body = det && det.message ? det.message : det;
            const meta = parseMeta(body && body.meta);
            const dur = firstNumber(body || {}, meta, DURATION_PATHS);
            out.detalheDeUmaMensagem = {
              respondeu: true,
              campos: Object.keys(body || {}).sort(),
              metaCampos: Object.keys(meta).sort(),
              temDuracao: dur != null,
            };
          } catch (e) {
            out.detalheDeUmaMensagem = { respondeu: false, erro: `${e.code || 'erro'}: ${e.message || ''}`.trim() };
          }
        }
      }
    }
    out.ok = true;
    out.version = r.version;
    out.dateFormat = r.dateFormat;
    out.pages = r.pages;
    out.truncated = r.truncated;
    out.reportedTotal = r.total;
    out.callsInDay = r.calls.length;
    out.fields = {
      userId: `${withUser}/${r.calls.length}`,
      callDuration: `${withSeconds}/${r.calls.length}`,
      statuses: [...new Set(r.calls.map((c) => c.status).filter(Boolean))].slice(0, 12),
      directions: [...new Set(r.calls.map((c) => c.direction))],
    };
    const names = await agentNames();
    out.agents = {
      resolved: [...new Set(r.calls.map((c) => c.userId).filter(Boolean))].filter((id) => names[id]).length,
      distinct: [...new Set(r.calls.map((c) => c.userId).filter(Boolean))].length,
    };
    if (!r.calls.length) {
      out.hint =
        'A rota respondeu, mas o dia veio sem ligação. Tente ?date= num dia de semana movimentado antes de concluir que o token não alcança as ligações.';
    } else if (withSeconds === 0) {
      const det = out.detalheDeUmaMensagem;
      out.hint = det && det.respondeu && det.temDuracao
        ? 'A exportação não traz duração, mas a rota de uma mensagem traz. Dá para buscar o detalhe por ligação — me mande este resultado.'
        : 'As ligações chegam sem duração em nenhum campo conhecido. Sem duração não dá para separar conversa de tentativa, e o relatório mostra só volume. Veja "shape" abaixo para o formato que a API devolveu.';
    } else if (withUser === 0) {
      out.hint =
        'As ligações chegam sem userId. O relatório por atendente fica vazio; use GHL_USER_NAMES ou aceite o relatório sem essa quebra.';
    }
  } catch (e) {
    out.error = { code: e.code || 'ghl_error', message: e.message || 'Falha ao consultar as ligações.' };
    if (e.code === 'ghl_unauthorized') {
      out.hint =
        'O token não tem permissão de leitura em conversas/mensagens. No GHL, em Private Integrations, marque os escopos de Conversations e Conversations/Message e gere o token de novo.';
    }
  }
  return out;
}
