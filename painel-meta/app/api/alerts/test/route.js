import { NextResponse } from 'next/server';
import { buildDigest } from '../../../../lib/alerts';
import { sendWhatsApp, whatsappConfigured, whatsappProvider, alertTo } from '../../../../lib/whatsapp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Atrás da senha do painel (o middleware cuida disso).
// GET  -> só monta o resumo e devolve o texto, sem enviar nada.
// POST -> monta e envia de verdade, para o número em ALERT_TO.
export async function GET() {
  try {
    const digest = await buildDigest({ onlyIfNews: false });
    return NextResponse.json({
      configured: whatsappConfigured(),
      provider: whatsappProvider(),
      to: alertTo() ? '•••' + alertTo().slice(-4) : null,
      text: digest.text,
      campaigns: digest.campaigns,
      level: digest.level || null,
    });
  } catch (err) {
    return NextResponse.json({ error: { code: err.code || 'error', message: err.message } }, { status: 502 });
  }
}

export async function POST() {
  if (!whatsappConfigured()) {
    return NextResponse.json({ error: { code: 'not_configured', message: 'WhatsApp não configurado no servidor.' } }, { status: 200 });
  }
  try {
    const digest = await buildDigest({ onlyIfNews: false });
    if (!digest.text) return NextResponse.json({ sent: false, reason: digest.reason });
    const out = await sendWhatsApp(digest.text);
    return NextResponse.json({ sent: true, provider: out.provider, id: out.id, to: '•••' + alertTo().slice(-4) });
  } catch (err) {
    return NextResponse.json({ error: { code: err.code || 'error', message: err.message } }, { status: 502 });
  }
}
