// Envio de mensagem por WhatsApp.
//
// Dois caminhos, escolhidos por variável de ambiente. Sem configuração nenhuma,
// `whatsappConfigured()` devolve false e o painel segue funcionando igual —
// o alerta só não sai.
//
// A mensagem vai SEMPRE para o número em ALERT_TO. Não há como o painel mandar
// mensagem para outra pessoa: o destinatário é uma variável do servidor, não
// um campo de tela.

const META_VERSION = process.env.META_GRAPH_VERSION || 'v23.0';
const TIMEOUT_MS = 15000;

export function whatsappProvider() {
  const p = (process.env.WHATSAPP_PROVIDER || '').toLowerCase();
  if (p === 'meta' || p === 'twilio') return p;
  if (process.env.WHATSAPP_PHONE_ID && process.env.WHATSAPP_TOKEN) return 'meta';
  if (process.env.TWILIO_SID && process.env.TWILIO_TOKEN) return 'twilio';
  return null;
}

export function alertTo() {
  // Só dígitos: "+1 (617) 555-0100" vira "16175550100".
  return String(process.env.ALERT_TO || '').replace(/\D/g, '');
}

export function whatsappConfigured() {
  const p = whatsappProvider();
  if (!p || !alertTo()) return false;
  if (p === 'meta') return !!(process.env.WHATSAPP_PHONE_ID && process.env.WHATSAPP_TOKEN);
  return !!(process.env.TWILIO_SID && process.env.TWILIO_TOKEN && process.env.TWILIO_FROM);
}

export class SendError extends Error {
  constructor(code, message, detail) {
    super(message);
    this.code = code;
    this.detail = detail;
  }
}

async function post(url, init) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } catch (err) {
    throw new SendError('network', 'Não foi possível falar com o provedor do WhatsApp.', String(err && err.message));
  } finally {
    clearTimeout(timer);
  }
}

// --- WhatsApp Cloud API (Meta) ---
//
// Atenção ao ponto que derruba quase toda primeira tentativa: mensagem iniciada
// pelo negócio, fora da janela de 24h desde a última mensagem da pessoa, PRECISA
// usar um modelo (template) aprovado. Texto livre só passa dentro da janela.
// Por isso o padrão aqui é template, com o resumo entrando como {{1}}.
async function sendMeta(text) {
  const phoneId = process.env.WHATSAPP_PHONE_ID;
  const token = process.env.WHATSAPP_TOKEN;
  const to = alertTo();
  const template = process.env.WHATSAPP_TEMPLATE || '';
  const lang = process.env.WHATSAPP_TEMPLATE_LANG || 'pt_BR';

  const body = template
    ? {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: template,
          language: { code: lang },
          components: [{ type: 'body', parameters: [{ type: 'text', text }] }],
        },
      }
    : { messaging_product: 'whatsapp', to, type: 'text', text: { preview_url: false, body: text } };

  const res = await post(`https://graph.facebook.com/${META_VERSION}/${phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = json.error || {};
    const code = err.code === 190 ? 'token' : err.code === 131047 || err.code === 131026 ? 'needs_template' : 'provider';
    throw new SendError(code, err.message || 'A Meta recusou o envio.', json);
  }
  return { provider: 'meta', id: (json.messages && json.messages[0] && json.messages[0].id) || null, usedTemplate: !!template };
}

// --- Twilio ---
async function sendTwilio(text) {
  const sid = process.env.TWILIO_SID;
  const token = process.env.TWILIO_TOKEN;
  const from = String(process.env.TWILIO_FROM || '').replace(/\D/g, '');
  const params = new URLSearchParams({
    From: `whatsapp:+${from}`,
    To: `whatsapp:+${alertTo()}`,
    Body: text,
  });
  const res = await post(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const code = res.status === 401 ? 'token' : 'provider';
    throw new SendError(code, json.message || 'O Twilio recusou o envio.', json);
  }
  return { provider: 'twilio', id: json.sid || null, usedTemplate: false };
}

// O corpo de um modelo do WhatsApp não aceita mensagem sem fim.
export function trim(text, max = 900) {
  const t = String(text || '').trim();
  if (t.length <= max) return t;
  return t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}

export async function sendWhatsApp(text) {
  if (!whatsappConfigured()) {
    throw new SendError('not_configured', 'WhatsApp não configurado no servidor.');
  }
  const msg = trim(text, Number(process.env.WHATSAPP_MAX_CHARS || 900));
  return whatsappProvider() === 'meta' ? sendMeta(msg) : sendTwilio(msg);
}
