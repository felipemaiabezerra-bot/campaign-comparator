import { NextResponse } from 'next/server';
import { buildDigest } from '../../../../lib/alerts';
import { sendWhatsApp, whatsappConfigured } from '../../../../lib/whatsapp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Chamada pelo agendador da Vercel. Não passa pela senha do painel (não há
// navegador aqui), por isso exige o segredo em CRON_SECRET.
function authorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = request.headers.get('authorization') || '';
  if (auth === `Bearer ${secret}`) return true;
  const url = new URL(request.url);
  return url.searchParams.get('key') === secret;
}

export async function GET(request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  if (!whatsappConfigured()) {
    return NextResponse.json({ skipped: 'whatsapp_not_configured' }, { status: 200 });
  }
  const url = new URL(request.url);
  const onlyIfNews = url.searchParams.get('all') !== '1';

  try {
    const digest = await buildDigest({ onlyIfNews });
    if (!digest.text) {
      return NextResponse.json({ sent: false, reason: digest.reason, campaigns: digest.campaigns });
    }
    const out = await sendWhatsApp(digest.text);
    return NextResponse.json({ sent: true, provider: out.provider, id: out.id, level: digest.level, campaigns: digest.campaigns });
  } catch (err) {
    return NextResponse.json(
      { sent: false, error: { code: err.code || 'error', message: err.message || 'Falha ao montar ou enviar o resumo.' } },
      { status: 502 },
    );
  }
}
