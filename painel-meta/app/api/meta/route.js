import { NextResponse } from 'next/server';
import { runQuery } from '../../../lib/meta';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// A Vercel corta a função no padrão da conta (10 s no Hobby). Consultas largas
// — todos os criativos, desde o início — passam disso. lib/meta.js tem um
// orçamento interno menor que este teto e devolve o que já tem antes do corte.
export const maxDuration = 60;

export async function POST(request) {
  let body = {};
  try {
    body = await request.json();
  } catch (e) {
    body = {};
  }

  try {
    const rows = await runQuery(body.input);
    return NextResponse.json({
      payload: { ad_entities: rows },
      cache: { storedAt: Date.now() },
    });
  } catch (err) {
    const code = err && err.code ? err.code : 'tool_error';
    const status = code === 'needs_reauth' || code === 'server_not_connected' ? 401 : 502;
    return NextResponse.json(
      {
        error: {
          code,
          message: (err && err.message) || 'Falha ao consultar a Graph API.',
          retryable: Boolean(err && err.retryable),
        },
      },
      { status },
    );
  }
}
