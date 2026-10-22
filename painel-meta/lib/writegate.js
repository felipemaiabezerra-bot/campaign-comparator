// A porta da escrita: senha própria e freio de tentativas.
// Separado da rota para ser testável sem o Next por perto.
import { safeEqual, sha256Hex } from './auth.js';

export async function writeAllowed(given) {
  const pass = process.env.APP_WRITE_PASSWORD || '';
  if (!pass) return { ok: false, code: 'write_disabled' };
  if (pass.length < 8) return { ok: false, code: 'write_password_weak' };
  const a = await sha256Hex(`painel-meta-write:${String(given || '')}`);
  const b = await sha256Hex(`painel-meta-write:${pass}`);
  return safeEqual(a, b) ? { ok: true } : { ok: false, code: 'write_password_wrong' };
}

export function writeEnabled() {
  const pass = process.env.APP_WRITE_PASSWORD || '';
  return pass.length >= 8;
}

// 5 erros de senha de escrita por IP em 10 minutos. Memória da instância.
const WINDOW_MS = 10 * 60 * 1000;
const MAX = 5;
const fails = new Map();
export function tooMany(key) {
  const r = fails.get(key);
  return !!(r && Date.now() - r.first < WINDOW_MS && r.count >= MAX);
}
export function countFail(key) {
  const r = fails.get(key);
  const now = Date.now();
  if (!r || now - r.first > WINDOW_MS) fails.set(key, { first: now, count: 1 });
  else r.count += 1;
  if (fails.size > 500) for (const [k, v] of fails) if (now - v.first > WINDOW_MS) fails.delete(k);
}
export function clientKey(headers) {
  const fwd = headers.get('x-forwarded-for') || '';
  return (fwd.split(',')[0] || headers.get('x-real-ip') || 'desconhecido').trim();
}
