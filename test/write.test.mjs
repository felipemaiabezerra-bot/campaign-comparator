// Testa a camada de escrita com a Graph API simulada. Nada é alterado de verdade.
process.env.META_ACCESS_TOKEN = 'fake';
process.env.META_AD_ACCOUNT_ID = '1323854968064258';

const posts = [];
const store = { '120251626137520548': { id: '120251626137520548', name: 'Mafe Rent', status: 'ACTIVE', effective_status: 'ACTIVE' },
                '120251626137540548': { id: '120251626137540548', name: 'ESP CAMPAIGN 043', status: 'ACTIVE', effective_status: 'ACTIVE', daily_budget: '13200' } };
globalThis.fetch = async (url, init) => {
  const u = new URL(String(url));
  const id = u.pathname.split('/').pop();
  if (init && init.method === 'POST') {
    const p = Object.fromEntries(new URLSearchParams(init.body));
    posts.push({ id, p });
    if (!p.access_token) return { ok: false, status: 400, json: async () => ({ error: { code: 190, message: 'no token' } }) };
    if (p.status) store[id].status = p.status, store[id].effective_status = p.status;
    if (p.daily_budget) store[id].daily_budget = p.daily_budget;
    return { ok: true, status: 200, json: async () => ({ success: true }) };
  }
  return { ok: true, status: 200, json: async () => (store[id] || { data: [] }) };
};

const { updateEntity, readEntity } = await import('../lib/meta.js');
let fail = 0;
const check = (ok, label, extra) => { if (!ok) fail++; console.log((ok ? '✓ ' : '✗ ') + label + (extra ? ' — ' + extra : '')); };
const rejects = async (fn, label) => { try { await fn(); check(false, label, 'não recusou'); } catch (e) { check(true, label, e.message); } };

// pausar anúncio
const r1 = await updateEntity('ad', '120251626137520548', { status: 'paused' });
check(posts[0].p.status === 'PAUSED', 'status vai em maiúsculas para a Meta');
check(r1.before.status === 'ACTIVE' && r1.after.status === 'PAUSED', 'devolve o antes e o depois lidos da Meta', r1.before.status + ' → ' + r1.after.status);
check(!('daily_budget' in posts[0].p), 'pausar não manda orçamento junto');

// orçamento em centavos
const r2 = await updateEntity('campaign', '120251626137540548', { daily_budget: 158 });
check(posts[1].p.daily_budget === '15800', 'orçamento vai em centavos', posts[1].p.daily_budget);
check(r2.before.daily_budget === 132 && r2.after.daily_budget === 158, 'antes/depois em dólares', r2.before.daily_budget + ' → ' + r2.after.daily_budget);

// recusas
await rejects(() => updateEntity('ad', '120251626137520548', { daily_budget: 50 }), 'anúncio não aceita orçamento');
await rejects(() => updateEntity('campaign', '120251626137540548', { name: 'x' }), 'campo fora da lista é recusado');
await rejects(() => updateEntity('campaign', '120251626137540548', { status: 'DELETED' }), 'status que não é ACTIVE/PAUSED é recusado');
await rejects(() => updateEntity('campaign', '120251626137540548', { daily_budget: 0.5 }), 'orçamento abaixo de US$ 1 é recusado');
await rejects(() => updateEntity('campaign', '120251626137540548', { daily_budget: 500000 }), 'orçamento absurdo é recusado');
await rejects(() => updateEntity('campaign', 'abc', { status: 'PAUSED' }), 'ID inválido é recusado');
await rejects(() => updateEntity('pixel', '123456', { status: 'PAUSED' }), 'nível desconhecido é recusado');
await rejects(() => updateEntity('campaign', '120251626137540548', { status: 'PAUSED', daily_budget: 100 }), 'duas alterações de uma vez são recusadas');
check(posts.length === 2, 'nenhuma das recusas chegou à Meta', posts.length + ' POSTs');

// a porta de escrita
process.env.APP_WRITE_PASSWORD = 'senha-longa-de-escrita';
const { writeAllowed, writeEnabled, tooMany, countFail } = await import('../lib/writegate.js');
check(writeEnabled() === true, 'com APP_WRITE_PASSWORD de 8+ caracteres, escrita ligada');
check((await writeAllowed('')).code === 'write_password_wrong', 'sem senha, recusa');
check((await writeAllowed('errada')).code === 'write_password_wrong', 'senha errada, recusa');
check((await writeAllowed('senha-longa-de-escrita')).ok === true, 'senha certa, libera');
for (let i = 0; i < 5; i++) countFail('2.2.2.2');
check(tooMany('2.2.2.2') === true && tooMany('9.9.9.9') === false, 'depois de 5 erros bloqueia só aquele IP');
process.env.APP_WRITE_PASSWORD = 'curta';
check(writeEnabled() === false && (await writeAllowed('curta')).code === 'write_password_weak', 'senha de escrita curta demais não vale');
delete process.env.APP_WRITE_PASSWORD;
check(writeEnabled() === false && (await writeAllowed('x')).code === 'write_disabled', 'sem APP_WRITE_PASSWORD, escrita desligada');

// registro
const { recordChange, recentChanges } = await import('../lib/changes.js');
recordChange({ level: 'ad', id: '1', name: 'Mafe Rent', change: { status: 'PAUSED' }, from: 'ACTIVE', to: 'PAUSED', by: '1.1.1.1', reason: 'teste' });
check(recentChanges()[0].name === 'Mafe Rent' && recentChanges()[0].at, 'a alteração fica registrada com hora');

console.log(fail ? '\n' + fail + ' VERIFICAÇÃO(ÕES) FALHOU' : '\nTudo certo.');
process.exit(fail ? 1 : 0);
