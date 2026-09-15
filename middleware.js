import { NextResponse } from 'next/server';
import { COOKIE_NAME, isAuthed } from './lib/auth';

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|login|api/login).*)'],
};

export async function middleware(request) {
  const hasPassword = Boolean(process.env.APP_PASSWORD);
  const authed = hasPassword && (await isAuthed(request.cookies.get(COOKIE_NAME)?.value));
  if (authed) return NextResponse.next();

  const isApi = request.nextUrl.pathname.startsWith('/api/');
  if (isApi) {
    return NextResponse.json(
      {
        error: {
          code: hasPassword ? 'not_granted' : 'server_not_connected',
          message: hasPassword
            ? 'Sessão expirada. Entre novamente.'
            : 'Defina a variável APP_PASSWORD para liberar o painel.',
        },
      },
      { status: 401 },
    );
  }

  const url = request.nextUrl.clone();
  url.pathname = '/login';
  url.search = hasPassword ? '' : '?setup=1';
  return NextResponse.redirect(url);
}
