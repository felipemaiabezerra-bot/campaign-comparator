// Autenticação simples por senha única, guardada em variável de ambiente.
// O cookie guarda apenas um hash da senha — a senha em si nunca vai para o navegador.

export const COOKIE_NAME = 'painel_meta_auth';

export async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function expectedCookie() {
  const pass = process.env.APP_PASSWORD || '';
  if (!pass) return null;
  return sha256Hex(`painel-meta:${pass}`);
}

export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function isAuthed(cookieValue) {
  const expected = await expectedCookie();
  if (!expected) return false;
  return safeEqual(cookieValue || '', expected);
}
