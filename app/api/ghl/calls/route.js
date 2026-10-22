import { NextResponse } from 'next/server';
import { dailyCallReport, resolveDateKey } from '../../../../lib/calldaily';
import { probeCalls, callsConfigured, TZ } from '../../../../lib/ghlcalls';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// A API pública do GHL não tem endpoint de ligações: o relatório é montado a
// partir da exportação de mensagens, com paginação. Passa dos 10 s do padrão
// Hobby. lib/calldaily.js tem um orçamento interno menor que este teto.
export const maxDuration = 60;

export async function GET(request) {
  const url = new URL(request.url);

  if (!callsConfigured()) {
    return NextResponse.json(
      { error: { code: 'ghl_not_configured', message: 'GoHighLevel não configurado no servidor.' } },
      { status: 200 },
    );
  }

  // ?probe=1 é o diagnóstico: diz se o token alcança as ligações, em que
  // versão e em que formato de data, sem devolver dado de cliente.
  if (url.searchParams.get('probe') === '1') {
    const out = await probeCalls({
      dateKey: url.searchParams.get('date') || undefined,
      deadline: Date.now() + 40000,
    });
    return NextResponse.json({ payload: out, cache: { storedAt: Date.now() } });
  }

  try {
    const report = await dailyCallReport(resolveDateKey(url.searchParams.get('date'), TZ));
    return NextResponse.json({ payload: report, cache: { storedAt: Date.now() } });
  } catch (err) {
    const code = (err && err.code) || 'ghl_error';
    return NextResponse.json(
      {
        error: {
          code,
          message: (err && err.message) || 'Falha ao consultar as ligações do GoHighLevel.',
          retryable: Boolean(err && err.retryable),
        },
      },
      { status: code === 'ghl_unauthorized' ? 401 : 502 },
    );
  }
}
