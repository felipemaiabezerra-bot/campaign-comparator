import { NextResponse } from 'next/server';
import { dailyCallReport } from '../../../../lib/calldaily';
import { callDigestText } from '../../../../lib/callreport';
import { shiftDay, todayKey, TZ } from '../../../../lib/ghlcalls';
import { sendWhatsApp, whatsappConfigured } from '../../../../lib/whatsapp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Chamada pelo agendador da Vercel. Não passa pela senha do painel (não há
// navegador aqui), por isso exige o segredo em CRON_SECRET — igual ao
// /api/cron/alerts.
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
  const url = new URL(request.url);
  const dry = url.searchParams.get('dry') === '1';

  // O dia a fechar é SEMPRE o anterior no fuso do relatório, nunca "agora".
  // O agendador da Vercel no plano gratuito dispara com folga de até uma hora,
  // e ela é para a frente: calcular a partir do relógio faria o relatório
  // pular ou repetir um dia quando o disparo atrasasse.
  const dateKey = url.searchParams.get('date') || shiftDay(todayKey(TZ), -1);

  try {
    const report = await dailyCallReport(dateKey);
    const text = callDigestText(report);
    if (dry) {
      return NextResponse.json({ sent: false, dry: true, date: report.date, text, report });
    }
    if (!whatsappConfigured()) {
      return NextResponse.json({ sent: false, skipped: 'whatsapp_not_configured', date: report.date, text });
    }
    const out = await sendWhatsApp(text);
    return NextResponse.json({
      sent: true,
      provider: out.provider,
      id: out.id,
      date: report.date,
      calls: report.totals.calls,
      talks: report.totals.talks,
      level: report.verdict.level,
      truncated: report.truncated,
    });
  } catch (err) {
    return NextResponse.json(
      { sent: false, date: dateKey, error: { code: err.code || 'error', message: err.message || 'Falha ao montar ou enviar o relatório.' } },
      { status: 502 },
    );
  }
}
