import { NextResponse } from 'next/server';
import { crmSummary, crmDebug, ghlConfigured } from '../../../lib/ghl';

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

  if (!ghlConfigured()) {
    return NextResponse.json(
      { error: { code: 'ghl_not_configured', message: 'GoHighLevel não configurado no servidor.' } },
      { status: 200 },
    );
  }

  try {
    const period = body.period || {};
    const data = body.view === 'debug' ? await crmDebug(period) : await crmSummary(period, { fresh: Boolean(body.fresh) });
    return NextResponse.json({ payload: data, cache: { storedAt: Date.now() } });
  } catch (err) {
    const code = (err && err.code) || 'ghl_error';
    return NextResponse.json(
      {
        error: {
          code,
          message: (err && err.message) || 'Falha ao consultar o GoHighLevel.',
          retryable: Boolean(err && err.retryable),
        },
      },
      { status: code === 'ghl_unauthorized' ? 401 : 502 },
    );
  }
}
