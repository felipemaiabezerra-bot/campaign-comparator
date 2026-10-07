import { NextResponse } from 'next/server';
import { fetchVideoSource } from '../../../../lib/meta.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// A Vercel corta a função no padrão da conta (10 s no Hobby). Consultas largas
// — todos os criativos, desde o início — passam disso. lib/meta.js tem um
// orçamento interno menor que este teto e devolve o que já tem antes do corte.
export const maxDuration = 60;

// Endereço do vídeo de um criativo, pedido na hora de assistir.
// Fica atrás da senha do painel (middleware), como o resto da API.
export async function GET(request) {
  const u = new URL(request.url);
  try {
    const v = await fetchVideoSource(u.searchParams.get('id'), u.searchParams.get('story'), u.searchParams.get('ad'));
    return NextResponse.json({ video: v }, { headers: { 'cache-control': 'no-store' } });
  } catch (err) {
    const code = (err && err.code) || 'tool_error';
    return NextResponse.json({ error: { code, message: (err && err.message) || 'Falha ao buscar o vídeo.' } },
      { status: code === 'needs_reauth' || code === 'server_not_connected' ? 401 : 502 });
  }
}
