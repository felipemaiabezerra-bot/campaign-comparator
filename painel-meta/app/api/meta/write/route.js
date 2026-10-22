import { NextResponse } from 'next/server';
import { updateEntity } from '../../../../lib/meta.js';
import { recordChange, recentChanges } from '../../../../lib/changes.js';
import { writeAllowed, writeEnabled, tooMany, countFail, clientKey } from '../../../../lib/writegate.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// A escrita tem uma senha própria, separada da senha de leitura.
// Sem APP_WRITE_PASSWORD no servidor, nada aqui funciona — é o padrão seguro:
// o painel nasce só leitura e continua assim até alguém decidir o contrário.

export async function GET() {
  return NextResponse.json({ enabled: writeEnabled(), changes: recentChanges() });
}

export async function POST(request) {
  const key = clientKey(request.headers);
  if (tooMany(key)) {
    return NextResponse.json({ error: { code: 'too_many', message: 'Muitas tentativas. Espere alguns minutos.' } }, { status: 429 });
  }

  let body = {};
  try { body = await request.json(); } catch (e) { body = {}; }

  const gate = await writeAllowed(body.writePassword);
  if (!gate.ok) {
    if (gate.code === 'write_password_wrong') { countFail(key); await new Promise((r) => setTimeout(r, 500)); }
    return NextResponse.json({ error: { code: gate.code } }, { status: gate.code === 'write_password_wrong' ? 401 : 403 });
  }

  const level = String(body.level || '');
  const id = String(body.id || '');
  const change = {};
  if (body.status !== undefined) change.status = body.status;
  if (body.daily_budget !== undefined) change.daily_budget = body.daily_budget;

  try {
    const out = await updateEntity(level, id, change);
    const row = recordChange({
      level, id, name: out.after.name, change,
      from: change.status !== undefined ? out.before.status : out.before.daily_budget,
      to: change.status !== undefined ? out.after.status : out.after.daily_budget,
      by: key,
      reason: typeof body.reason === 'string' ? body.reason.slice(0, 200) : '',
    });
    return NextResponse.json({ ok: true, before: out.before, after: out.after, change: row });
  } catch (err) {
    return NextResponse.json(
      { error: { code: err.code || 'tool_error', message: err.message || 'Falha ao alterar.', retryable: !!err.retryable } },
      { status: err.code === 'tool_error' ? 400 : 502 },
    );
  }
}
