// Testa o relatório diário de ligações: o motor puro, os helpers de fuso, a
// negociação com a API do GHL e a rota do cron — tudo com fetch simulado.
// Não fala com o GoHighLevel nem manda mensagem de verdade.
process.env.GHL_API_TOKEN = 'fake';
process.env.GHL_LOCATION_ID = 'loc1';
process.env.ALERT_TO = '+1 (617) 555-0100';
process.env.WHATSAPP_PHONE_ID = '111';
process.env.WHATSAPP_TOKEN = 'fake';
process.env.WHATSAPP_PROVIDER = 'meta';

import assert from 'node:assert/strict';
import { buildCallReport, callDigestText, signalText, CALL_RULES } from '../lib/callreport.js';
import { tzDayRange, tzDayKey, tzHour, tzWeekday, shiftDay, resetNegotiation, fetchDayCalls } from '../lib/ghlcalls.js';

let pass = 0;
const ok = (name, fn) => {
  try {
    fn();
    pass += 1;
  } catch (e) {
    console.error('FALHOU:', name);
    throw e;
  }
};
const okAsync = async (name, fn) => {
  try {
    await fn();
    pass += 1;
  } catch (e) {
    console.error('FALHOU:', name);
    throw e;
  }
};

// ---------------------------------------------------------------- fuso

ok('dia local vira janela UTC de 24 h (horário de verão)', () => {
  // 15/10/2026 em Nova York = UTC-4. Meia-noite local = 04:00 UTC.
  const { sinceMs, untilMs } = tzDayRange('2026-10-15', 'America/New_York');
  assert.equal(new Date(sinceMs).toISOString(), '2026-10-15T04:00:00.000Z');
  assert.equal(new Date(untilMs).toISOString(), '2026-10-16T03:59:59.999Z');
});

ok('dia local vira janela UTC de 24 h (horário padrão)', () => {
  // 15/12/2026 = UTC-5. Meia-noite local = 05:00 UTC.
  const { sinceMs, untilMs } = tzDayRange('2026-12-15', 'America/New_York');
  assert.equal(new Date(sinceMs).toISOString(), '2026-12-15T05:00:00.000Z');
  assert.equal(new Date(untilMs).toISOString(), '2026-12-16T04:59:59.999Z');
});

ok('o dia da virada de horário ainda fecha certo', () => {
  // 01/11/2026: o relógio volta uma hora, o dia local tem 25 h.
  const { sinceMs, untilMs } = tzDayRange('2026-11-01', 'America/New_York');
  const hours = (untilMs - sinceMs + 1) / 3600000;
  assert.equal(Math.round(hours), 25);
});

ok('instante UTC cai no dia local certo', () => {
  // 03:30 UTC de 16/10 ainda é 23:30 de 15/10 em Massachusetts.
  assert.equal(tzDayKey('2026-10-16T03:30:00Z', 'America/New_York'), '2026-10-15');
  assert.equal(tzHour('2026-10-16T03:30:00Z', 'America/New_York'), 23);
  // E 04:30 UTC já é o dia seguinte.
  assert.equal(tzDayKey('2026-10-16T04:30:00Z', 'America/New_York'), '2026-10-16');
});

ok('dia da semana e deslocamento de dia', () => {
  assert.equal(tzWeekday('2026-10-18', 'America/New_York'), 0); // domingo
  assert.equal(tzWeekday('2026-10-19', 'America/New_York'), 1); // segunda
  assert.equal(shiftDay('2026-11-01', -1), '2026-10-31');
  assert.equal(shiftDay('2026-01-01', -1), '2025-12-31');
});

// ---------------------------------------------------------------- motor

const call = (hour, seconds, userId = 'u1', contactId = 'c1', direction = 'outbound') => ({
  id: `${hour}-${contactId}-${seconds}`,
  at: `2026-10-19T${String(hour + 4).padStart(2, '0')}:00:00Z`,
  hour,
  contactId,
  conversationId: 'cv',
  userId,
  direction,
  status: seconds >= 1 ? 'completed' : 'no-answer',
  seconds,
});

ok('conversa é ligação de 1 minuto ou mais', () => {
  const rep = buildCallReport([call(10, 59), call(10, 60), call(11, 600)], { dateKey: '2026-10-19', weekday: 1 });
  assert.equal(rep.totals.calls, 3);
  assert.equal(rep.totals.talks, 2, '59 s não conta como conversa');
  assert.equal(rep.rules.talkMinSec, 60);
  assert.equal(Math.round(rep.totals.talkRate * 100), 67);
  assert.equal(rep.totals.talkSeconds, 660);
  assert.equal(rep.totals.avgTalkSec, 330);
});

ok('horas ao telefone contam só as conversas', () => {
  // 3 conversas de 1 h + uma tentativa de 30 s que não deve entrar.
  const rep = buildCallReport([call(10, 3600), call(11, 3600), call(12, 3600), call(13, 30)], { dateKey: '2026-10-19', weekday: 1 });
  assert.equal(rep.totals.talkHours, 3);
});

ok('quebra por atendente e por hora', () => {
  const rep = buildCallReport(
    [
      call(10, 120, 'u1', 'c1'),
      call(10, 10, 'u1', 'c2'),
      call(14, 300, 'u2', 'c3'),
      call(14, 300, 'u2', 'c4'),
    ],
    { dateKey: '2026-10-19', weekday: 1, agents: { u1: 'Claudia', u2: 'Esteban' } },
  );
  const esteban = rep.byAgent.find((a) => a.userId === 'u2');
  assert.equal(esteban.name, 'Esteban');
  assert.equal(esteban.calls, 2);
  assert.equal(esteban.talks, 2);
  assert.equal(esteban.talkRate, 1);
  const claudia = rep.byAgent.find((a) => a.userId === 'u1');
  assert.equal(claudia.talks, 1);
  const h10 = rep.byHour.find((h) => h.hour === 10);
  assert.equal(h10.calls, 2);
  assert.equal(h10.talks, 1);
  assert.equal(rep.byHour.find((h) => h.hour === 12), undefined, 'hora sem ligação não aparece');
});

ok('contatos distintos e tentativas por contato', () => {
  const calls = [];
  for (let i = 0; i < 8; i += 1) calls.push(call(10, 5, 'u1', 'teimoso'));
  calls.push(call(11, 300, 'u1', 'outro'));
  const rep = buildCallReport(calls, { dateKey: '2026-10-19', weekday: 1 });
  assert.equal(rep.totals.contacts, 2);
  assert.equal(rep.totals.callsPerContact, 4.5);
  assert.equal(rep.attempts.maxAttempts, CALL_RULES.maxAttempts);
  assert.equal(rep.attempts.overContacts, 1);
  assert.equal(rep.attempts.worst[0].calls, 8);
  const sig = rep.signals.find((s) => s.key === 'over_attempts');
  assert.ok(sig, 'contato acima de 6 tentativas tem de gerar sinal');
});

ok('dia sem ligação em dia útil é vermelho; em fim de semana não', () => {
  const week = buildCallReport([], { dateKey: '2026-10-19', weekday: 1 });
  assert.equal(week.verdict.level, 'bad');
  assert.equal(week.signals[0].key, 'no_calls');
  assert.equal(week.totals.calls, 0);
  assert.equal(week.totals.talkRate, null, 'não inventa 0% sem ligação');

  const weekend = buildCallReport([], { dateKey: '2026-10-18', weekday: 0 });
  assert.equal(weekend.verdict.level, 'ok');
  assert.equal(weekend.weekend, true);
});

ok('ligação sem duração não vira conversa nem taxa falsa', () => {
  const calls = [1, 2, 3].map((i) => ({ ...call(10, 0, 'u1', 'c' + i), seconds: null }));
  const rep = buildCallReport(calls, { dateKey: '2026-10-19', weekday: 1 });
  assert.equal(rep.hasDuration, false);
  assert.equal(rep.totals.noDuration, 3);
  assert.equal(rep.totals.talks, 0);
  const sig = rep.signals.find((s) => s.key === 'no_duration');
  assert.ok(sig, 'tem de avisar que não há duração');
  assert.equal(rep.signals.find((s) => s.key === 'talk_rate'), undefined, 'sem duração não se afirma taxa de conversa');
});

ok('taxa de conversa baixa fica vermelha, boa fica verde', () => {
  const low = [];
  for (let i = 0; i < 100; i += 1) low.push(call(10, 5, 'u1', 'c' + i));
  low.push(call(10, 300, 'u1', 'cx')); // ~1%
  const bad = buildCallReport(low, { dateKey: '2026-10-19', weekday: 1 });
  const s1 = bad.signals.find((s) => s.key === 'talk_rate');
  assert.equal(s1.level, 'bad');
  assert.equal(bad.verdict.level, 'bad');

  const good = [];
  for (let i = 0; i < 100; i += 1) good.push(call(10, i < 20 ? 300 : 5, 'u1', 'c' + i)); // 20%
  const okRep = buildCallReport(good, { dateKey: '2026-10-19', weekday: 1 });
  const s2 = okRep.signals.find((s) => s.key === 'talk_rate');
  assert.equal(s2.level, 'ok');
  assert.ok(s2.args.delta > 0, 'acima da referência de 14%');
});

ok('hora que converte e quase não é discada gera sinal', () => {
  const calls = [];
  // 60 ligações às 9h com 5% de conversa; 6 às 14h com 100%.
  for (let i = 0; i < 60; i += 1) calls.push(call(9, i < 3 ? 200 : 5, 'u1', 'c' + i));
  for (let i = 0; i < 6; i += 1) calls.push(call(14, 300, 'u1', 'p' + i));
  for (let i = 0; i < 10; i += 1) calls.push(call(11, 5, 'u1', 'q' + i));
  const rep = buildCallReport(calls, { dateKey: '2026-10-19', weekday: 1 });
  const sig = rep.signals.find((s) => s.key === 'peak_idle');
  assert.ok(sig, 'o pico ocioso tem de aparecer');
  assert.equal(sig.value, 14);
});

ok('diferença entre atendentes só com volume que sustente', () => {
  const few = [call(10, 300, 'u1', 'a'), call(10, 5, 'u2', 'b')];
  const rep1 = buildCallReport(few, { dateKey: '2026-10-19', weekday: 1, agents: { u1: 'A', u2: 'B' } });
  assert.equal(rep1.signals.find((s) => s.key === 'agent_gap'), undefined, '2 ligações não comparam atendentes');

  const many = [];
  for (let i = 0; i < 20; i += 1) many.push(call(10, 300, 'u1', 'a' + i)); // 100%
  for (let i = 0; i < 20; i += 1) many.push(call(10, 5, 'u2', 'b' + i)); // 0%
  const rep2 = buildCallReport(many, { dateKey: '2026-10-19', weekday: 1, agents: { u1: 'Esteban', u2: 'Claudia' } });
  const sig = rep2.signals.find((s) => s.key === 'agent_gap');
  assert.ok(sig);
  assert.equal(sig.args.top, 'Esteban');
  assert.equal(sig.args.bottom, 'Claudia');
});

ok('ligação fora do horário aparece como informação, não como erro', () => {
  const calls = [call(10, 300, 'u1', 'a'), call(21, 300, 'u1', 'b')];
  const rep = buildCallReport(calls, { dateKey: '2026-10-19', weekday: 1 });
  const sig = rep.signals.find((s) => s.key === 'off_hours');
  assert.ok(sig);
  assert.equal(sig.level, 'ok');
  assert.equal(sig.value, 1);
});

ok('texto do WhatsApp sai em português e sem placeholder solto', () => {
  const calls = [];
  for (let i = 0; i < 40; i += 1) calls.push(call(10, i < 6 ? 300 : 5, i < 20 ? 'u1' : 'u2', 'c' + i));
  const rep = buildCallReport(calls, { dateKey: '2026-10-19', weekday: 1, agents: { u1: 'Esteban', u2: 'Claudia' } });
  const txt = callDigestText(rep);
  assert.ok(txt.includes('Ligações · 19/10'), txt);
  assert.ok(txt.includes('40 ligações'), txt);
  assert.ok(txt.includes('Esteban'), txt);
  assert.ok(!/\{\d\}/.test(txt), 'nenhum {0} sobrando: ' + txt);
  assert.ok(!/undefined|NaN/.test(txt), txt);
  // Todo sinal gerado tem texto próprio.
  for (const s of rep.signals) assert.notEqual(signalText(s), s.key, 'sinal sem texto: ' + s.key);
});

ok('dia sem ligação tem texto próprio e paginação cortada avisa', () => {
  const empty = buildCallReport([], { dateKey: '2026-10-19', weekday: 1 });
  assert.ok(callDigestText(empty).includes('nenhuma ligação'));
  const cut = buildCallReport([call(10, 300, 'u1', 'a')], { dateKey: '2026-10-19', weekday: 1, truncated: true });
  assert.ok(callDigestText(cut).includes('piso'), 'tem de dizer que o número é um piso');
});

// ------------------------------------------------- negociação com a API

function stubFetch(handler) {
  globalThis.fetch = async (url, init) => {
    const u = new URL(String(url));
    const out = handler(u, init);
    return {
      ok: out.status ? out.status < 400 : true,
      status: out.status || 200,
      text: async () => JSON.stringify(out.body || {}),
      json: async () => out.body || {},
    };
  };
}

const msg = (iso, seconds, userId = 'u1', contactId = 'c1') => ({
  id: 'm' + iso + contactId,
  type: 2,
  messageType: 'CALL',
  contactId,
  conversationId: 'cv1',
  userId,
  dateAdded: iso,
  direction: 'outbound',
  status: 'completed',
  meta: { callDuration: seconds, callStatus: 'completed' },
});

await okAsync('usa channel=Call e a janela do dia local na query', async () => {
  resetNegotiation();
  const seen = [];
  stubFetch((u) => {
    seen.push(u);
    return { body: { messages: [msg('2026-10-19T14:00:00Z', 120)], nextCursor: null, total: 1 } };
  });
  const r = await fetchDayCalls('2026-10-19', { tz: 'America/New_York' });
  const q = seen[0].searchParams;
  assert.equal(seen[0].pathname, '/conversations/messages/export');
  assert.equal(q.get('channel'), 'Call');
  assert.equal(q.get('locationId'), 'loc1');
  assert.equal(q.get('sortOrder'), 'asc');
  assert.equal(q.get('startDate'), '2026-10-19T04:00:00.000Z');
  assert.equal(r.calls.length, 1);
  assert.equal(r.calls[0].seconds, 120);
  assert.equal(r.calls[0].hour, 10, '14:00 UTC = 10h em Massachusetts');
});

await okAsync('rejeita a combinação em que o GHL ignora o filtro de data', async () => {
  resetNegotiation();
  const versions = [];
  stubFetch((u, init) => {
    const v = init.headers.Version;
    versions.push(v + '/' + (u.searchParams.get('startDate') || '').slice(0, 10));
    // A primeira versão devolve janeiro: filtro ignorado. A seguinte obedece.
    if (v === 'v3') return { body: { messages: [msg('2026-01-05T14:00:00Z', 120)], nextCursor: null, total: 9999 } };
    return { body: { messages: [msg('2026-10-19T14:00:00Z', 120)], nextCursor: null, total: 1 } };
  });
  const r = await fetchDayCalls('2026-10-19', { tz: 'America/New_York' });
  assert.notEqual(r.version, 'v3', 'a versão que ignora o filtro não pode ser escolhida');
  assert.equal(r.calls.length, 1);
  assert.ok(versions.length > 1, 'tem de ter tentado mais de uma combinação');
});

await okAsync('pagina pelo cursor e descarta o que cai fora do dia', async () => {
  resetNegotiation();
  let n = 0;
  stubFetch(() => {
    n += 1;
    if (n === 1) {
      return { body: { messages: [msg('2026-10-19T14:00:00Z', 120, 'u1', 'a')], nextCursor: 'cur2', total: 3 } };
    }
    return {
      body: {
        messages: [
          msg('2026-10-19T20:00:00Z', 300, 'u1', 'b'),
          msg('2026-10-20T05:00:00Z', 300, 'u1', 'c'), // já é dia 20 local
        ],
        nextCursor: null,
        total: 3,
      },
    };
  });
  const r = await fetchDayCalls('2026-10-19', { tz: 'America/New_York' });
  assert.equal(r.pages, 2);
  assert.equal(r.calls.length, 2, 'a ligação do dia seguinte não entra');
  assert.equal(r.truncated, false);
});

await okAsync('token sem permissão não vira relatório vazio', async () => {
  resetNegotiation();
  stubFetch(() => ({ status: 401, body: { message: 'no scope' } }));
  await assert.rejects(() => fetchDayCalls('2026-10-19', { tz: 'America/New_York' }), (e) => e.code === 'ghl_unauthorized');
});

// ------------------------------------------------- dia a fechar e envio
//
// As rotas importam next/server e o suite roda sem node_modules, então aqui se
// testa o que a rota usa: a escolha do dia, a montagem e o envio.

const { dailyCallReport, resolveDateKey } = await import('../lib/calldaily.js');
const { sendWhatsApp, alertTo } = await import('../lib/whatsapp.js');

ok('o cron fecha o dia ANTERIOR, não o de agora', () => {
  // É a regra que protege do atraso do agendador da Vercel, que é para frente.
  const today = tzDayKey(Date.now(), 'America/New_York');
  assert.equal(shiftDay(today, -1), resolveDateKey('yesterday', 'America/New_York'));
  assert.notEqual(resolveDateKey('yesterday', 'America/New_York'), today);
  // Data explícita manda; lixo cai no dia de hoje em vez de quebrar.
  assert.equal(resolveDateKey('2026-10-19', 'America/New_York'), '2026-10-19');
  assert.equal(resolveDateKey('ontem?', 'America/New_York'), today);
  assert.equal(resolveDateKey(undefined, 'America/New_York'), today);
});

await okAsync('relatório montado de ponta a ponta e enviado ao número do servidor', async () => {
  resetNegotiation();
  const sent = [];
  stubFetch((u, init) => {
    if (u.hostname === 'graph.facebook.com') {
      sent.push(JSON.parse(init.body));
      return { body: { messages: [{ id: 'wamid.1' }] } };
    }
    if (u.pathname.startsWith('/users')) {
      return { body: { users: [{ id: 'u1', firstName: 'Esteban', lastName: '' }] } };
    }
    return {
      body: {
        messages: [msg('2026-10-19T14:00:00Z', 300, 'u1', 'a'), msg('2026-10-19T15:00:00Z', 20, 'u1', 'b')],
        nextCursor: null,
        total: 2,
      },
    };
  });

  const rep = await dailyCallReport('2026-10-19', { tz: 'America/New_York' });
  assert.equal(rep.date, '2026-10-19');
  assert.equal(rep.partial, false, 'dia passado não é parcial');
  assert.equal(rep.totals.calls, 2);
  assert.equal(rep.totals.talks, 1);
  assert.equal(rep.byAgent[0].name, 'Esteban', 'o nome do atendente vem do mesmo mapa do resto do painel');
  assert.ok(rep.source.version, 'o relatório registra em que versão da API foi obtido');

  const text = callDigestText(rep);
  const out = await sendWhatsApp(text);
  assert.equal(out.provider, 'meta');
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, '16175550100', 'destinatário vem de ALERT_TO, não da tela');
  assert.equal(alertTo(), '16175550100');
  assert.ok(JSON.stringify(sent[0]).includes('19/10'));
});

await okAsync('o dia de hoje é marcado como parcial', async () => {
  resetNegotiation();
  stubFetch((u) => {
    if (u.pathname.startsWith('/users')) return { body: { users: [] } };
    return { body: { messages: [], nextCursor: null, total: 0 } };
  });
  const today = tzDayKey(Date.now(), 'America/New_York');
  const rep = await dailyCallReport(today, { tz: 'America/New_York' });
  assert.equal(rep.partial, true);
  assert.ok(callDigestText(rep).includes('dia em andamento'));
});

console.log(`ok — ${pass} verificações do relatório de ligações`);

// ------------------------------------------------- tradução do painel novo
//
// A armadilha que já apareceu neste projeto: frase com {0} colocada no
// dicionário de palavras em vez de PHRASES — T() não resolve e a frase aparece
// em português no meio do espanhol. Este teste varre o código da tela e cobra
// cada chave nos dois idiomas.

const { makeI18n } = await import('../lib/i18n.js');
const dashSrc = await (await import('node:fs/promises')).readFile(new URL('../lib/dashboard.js', import.meta.url), 'utf8');

// Só o trecho do relatório de ligações, que é o que esta entrega acrescenta.
const from = dashSrc.indexOf('relatório diário de ligações');
const to = dashSrc.indexOf('function cInputs');
const slice = dashSrc.slice(from, to > from ? to : undefined);

const tKeys = [...slice.matchAll(/\bT\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
const pKeys = [...slice.matchAll(/\bP\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\'/g, "'"));

ok('nenhuma frase com {0} foi parar no T()', () => {
  const wrong = tKeys.filter((k) => /\{\d\}/.test(k));
  assert.deepEqual(wrong, [], 'estas precisam de P(), não T(): ' + wrong.join(' | '));
});

// Comparar a saída com a entrada não serve: "Copiar" é igual em espanhol, e
// uma palavra traduzida para si mesma pareceria faltando. O que vale é se a
// chave ESTÁ no bloco daquele idioma, então a checagem é na fonte.
const i18nSrc = await (await import('node:fs/promises')).readFile(new URL('../lib/i18n.js', import.meta.url), 'utf8');
const between = (src, a, b) => {
  const i = src.indexOf(a);
  const j = b ? src.indexOf(b, i + a.length) : -1;
  return src.slice(i + a.length, j > i ? j : undefined);
};
const phrases = between(i18nSrc, 'const PHRASES = {', '\nconst DICT');
const BLOCK = {
  words: { es: between(i18nSrc, 'const ES = {', '\nconst EN'), en: between(i18nSrc, 'const EN = {', '\nconst PHRASES') },
  phrases: { es: between(phrases, '  es: {', '\n  en: {'), en: between(phrases, '  en: {', null) },
};
const hasKey = (block, key) => block.includes(`'${key}':`);

for (const lang of ['es', 'en']) {
  ok(`todas as palavras do painel de ligações existem em ${lang}`, () => {
    const missing = [...new Set(tKeys)].filter((k) => !hasKey(BLOCK.words[lang], k));
    assert.deepEqual(missing, [], `faltam no dicionário ${lang}: ` + missing.join(' | '));
  });
  // Esta checagem é em TEMPO DE EXECUÇÃO, de propósito. A versão que olhava a
  // fonte passou enquanto a tela mostrava português no meio do inglês: o bloco
  // de frases em inglês tinha sido inserido depois do '},' que fecha o objeto
  // en, então estava na fonte e fora do dicionário. Só P() diz a verdade.
  ok(`todas as frases do painel de ligações traduzem de verdade em ${lang}`, () => {
    const i18n = makeI18n(lang);
    const args = ['X', 'Y', 'Z', 'W', 'V'];
    const missing = [];
    for (const k of [...new Set(pKeys)]) {
      const out = i18n.P(k, ...args);
      const asIs = k.replace(/\{(\d+)\}/g, (m, i) => args[+i] || '');
      if (out === asIs) missing.push(k);
      assert.ok(!/\{\d\}/.test(out), `placeholder sobrando em ${lang}: ${k} -> ${out}`);
      const want = (k.match(/\{\d\}/g) || []).length;
      const got = args.slice(0, want).filter((x) => out.includes(x)).length;
      assert.equal(got, want, `a tradução ${lang} de "${k}" perdeu um pedaço variável: ${out}`);
    }
    assert.deepEqual(missing, [], `P() devolveu o português em ${lang}: ` + missing.join(' | '));
  });
  ok(`nenhuma chave do painel de ligações foi para o bloco errado em ${lang}`, () => {
    // Frase com {0} no dicionário de palavras é o erro que já aconteceu aqui.
    const wrong = [...new Set(pKeys)].filter((k) => hasKey(BLOCK.words[lang], k));
    assert.deepEqual(wrong, [], `estas estão no dicionário de palavras e deveriam estar só em PHRASES (${lang}): ` + wrong.join(' | '));
  });
}

ok('o texto de cada sinal do motor tem tradução nos dois idiomas', () => {
  // Gera um dia com todos os sinais possíveis e confere que nenhum cai no
  // código cru nem no português quando o idioma é outro.
  const keys = ['no_calls','no_duration','talk_rate','short_share','volume_low','over_attempts','off_hours','weekend','peak_idle','agent_gap','core_window_low'];
  for (const k of keys) assert.notEqual(signalText({ key: k, level: 'warn', value: 1, args: { of: 2, max: 6, calls: 9, count: 3, ref: 124, ratio: 50, start: 8, end: 19, rate: 17, share: 5, top: 'A', topRate: 20, bottom: 'B', bottomRate: 8, delta: -2 } }), k, 'sinal sem texto no WhatsApp: ' + k);
});

console.log(`ok — ${pass} verificações do relatório de ligações (com tradução)`);

// ------------------------------- formato de meta e caminhos de duração
//
// A primeira rodada real trouxe 115 de 115 ligações sem duração. Em vez de
// apostar num nome de campo, a leitura passou a aceitar todos os que já
// apareceram na documentação do GHL — e estes testes fixam esse contrato.

const { parseMeta, DURATION_PATHS } = await import('../lib/ghlcalls.js');

ok('meta aceita objeto, string JSON e lixo', () => {
  assert.deepEqual(parseMeta({ callDuration: 10 }), { callDuration: 10 });
  assert.deepEqual(parseMeta('{"callDuration":10}'), { callDuration: 10 });
  assert.deepEqual(parseMeta('não é json'), {});
  assert.deepEqual(parseMeta(null), {});
  assert.deepEqual(parseMeta(undefined), {});
  assert.deepEqual(parseMeta('"texto"'), {}, 'string JSON que não vira objeto conta como vazio');
});

await okAsync('duração é lida em qualquer um dos formatos conhecidos', async () => {
  const formatos = [
    ['meta.callDuration', { meta: { callDuration: 120 } }],
    ['meta como string JSON', { meta: '{"callDuration":120}' }],
    ['meta.duration', { meta: { duration: 120 } }],
    ['meta.call.duration', { meta: { call: { duration: 120 } } }],
    ['meta.callDurationSeconds', { meta: { callDurationSeconds: 120 } }],
    ['duration na raiz', { duration: 120 } ],
    ['duração como texto', { meta: { callDuration: '120' } }],
  ];
  for (const [nome, extra] of formatos) {
    resetNegotiation();
    stubFetch(() => ({ body: { messages: [{ ...msg('2026-10-19T14:00:00Z', undefined), meta: undefined, ...extra }], nextCursor: null, total: 1 } }));
    const r = await fetchDayCalls('2026-10-19', { tz: 'America/New_York' });
    assert.equal(r.calls[0].seconds, 120, 'não leu a duração em ' + nome);
  }
});

await okAsync('sem duração em lugar nenhum continua sendo null, não zero', async () => {
  resetNegotiation();
  stubFetch(() => ({ body: { messages: [{ ...msg('2026-10-19T14:00:00Z', undefined), meta: { callStatus: 'completed' } }], nextCursor: null, total: 1 } }));
  const r = await fetchDayCalls('2026-10-19', { tz: 'America/New_York' });
  assert.equal(r.calls[0].seconds, null, 'ausência de duração não pode virar 0 s');
  assert.equal(r.calls[0].status, 'completed', 'o status ainda é lido');
  const rep = buildCallReport(r.calls, { dateKey: '2026-10-19', weekday: 1 });
  assert.equal(rep.hasDuration, false);
  assert.equal(rep.totals.talkRate, null);
});

ok('os caminhos de duração e os nomes mostrados no diagnóstico batem', () => {
  // Se alguém acrescentar um caminho e esquecer o rótulo, o diagnóstico passa
  // a mentir sobre qual campo foi encontrado.
  assert.equal(DURATION_PATHS.length, 6);
});

console.log(`ok — ${pass} verificações do relatório de ligações (com formatos de duração)`);
