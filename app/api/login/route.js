import { NextResponse } from 'next/server';
import { COOKIE_NAME, expectedCookie, safeEqual, sha256Hex } from '../../../lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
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
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json({ ok: false, message: 'Senha incorreta.' }, { status: 401 });
  }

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
