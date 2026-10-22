import { NextResponse } from 'next/server';
import { COOKIE_NAME, expectedCookie, safeEqual, sha256Hex } from '../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Freio para quem fica tentando senha. Vive na memória da instância, então não
// é uma tranca — a Vercel pode ter várias instâncias e elas não se falam. Mas
// tira do mapa o ataque trivial de um script chutando senha em sequência, que
// era exatamente o que não tinha nada segurando antes.
const MAX_TRIES = 8;
const WINDOW_MS = 10 * 60 * 1000;
const attempts = new Map();

function clientKey(request) {
  const fwd = request.headers.get('x-forwarded-for') || '';
  return (fwd.split(',')[0] || request.headers.get('x-real-ip') || 'desconhecido').trim();
}

function tooMany(key) {
  const now = Date.now();
  const rec = attempts.get(key);
  if (!rec || now - rec.first > WINDOW_MS) return false;
  return rec.count >= MAX_TRIES;
}

function countFail(key) {
  const now = Date.now();
  const rec = attempts.get(key);
  if (!rec || now - rec.first > WINDOW_MS) attempts.set(key, { first: now, count: 1 });
  else rec.count += 1;
  // Não deixa o mapa crescer para sempre.
  if (attempts.size > 500) {
    for (const [k, v] of attempts) if (now - v.first > WINDOW_MS) attempts.delete(k);
  }
}

export async function POST(request) {
  const key = clientKey(request);
  if (tooMany(key)) {
    await new Promise((r) => setTimeout(r, 1500));
    return NextResponse.json(
      { ok: false, message: 'Muitas tentativas. Espere alguns minutos.' },
      { status: 429 },
    );
  }

  const pass = process.env.APP_PASSWORD || '';
  if (!pass) {
    return NextResponse.json(
      { ok: false, message: 'O painel ainda não tem senha configurada (APP_PASSWORD).' },
      { status: 500 },
    );
  }

  let body = {};
  try {
    body = await request.json();
  } catch (e) {
    body = {};
  }

  const given = await sha256Hex(`painel-meta:${String(body.password || '')}`);
  const expected = await expectedCookie();

  if (!safeEqual(given, expected)) {
    countFail(key);
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json({ ok: false, message: 'Senha incorreta.' }, { status: 401 });
  }

  attempts.delete(key);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, expected, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, '', { path: '/', maxAge: 0 });
  return res;
}
