// Testa o resumo do WhatsApp de ponta a ponta no servidor, com a Graph API e o
// provedor de mensagem simulados. Não manda mensagem nenhuma de verdade.
process.env.META_ACCESS_TOKEN = 'fake';
process.env.META_AD_ACCOUNT_ID = '1323854968064258';
process.env.ALERT_TO = '+1 (617) 555-0100';
process.env.WHATSAPP_PHONE_ID = '111';
process.env.WHATSAPP_TOKEN = 'fake';
process.env.WHATSAPP_PROVIDER = 'meta';
process.env.ALERT_PERIOD = 'last_14d';

const days = [];
for (let i = 14; i >= 1; i--) {
  const d = new Date(); d.setDate(d.getDate() - i);
  const leads = i <= 3 ? 4 : 10;
  days.push({ date_start: d.toISOString().slice(0, 10), spend: '132.00', impressions: '4000', clicks: '130',
    actions: [{ action_type: 'leadgen.other', value: String(leads) }],
    cost_per_action_type: [{ action_type: 'leadgen.other', value: '13.20' }] });
}
const campaignRow = { campaign_id: '1', campaign_name: 'ESP CAMPAIGN 043', spend: '1848.00', impressions: '56000',
  reach: '40000', frequency: '1.40', clicks: '1820', ctr: '3.25', cpm: '33.00',
  actions: [{ action_type: 'leadgen.other', value: '124' }], cost_per_action_type: [{ action_type: 'leadgen.other', value: '14.90' }] };
const adRows = [
  { ad_id: 'a1', ad_name: 'Mafe/Juan Rent', spend: '1600.00', actions: [{ action_type: 'leadgen.other', value: '116' }], cost_per_action_type: [{ action_type: 'leadgen.other', value: '13.79' }] },
  { ad_id: 'a2', ad_name: 'Mafe Rent', spend: '248.00', actions: [{ action_type: 'leadgen.other', value: '8' }], cost_per_action_type: [{ action_type: 'leadgen.other', value: '31.00' }] },
];
const adsetRows = [
  { adset_id: 's1', adset_name: 'TARGET', region: 'Massachusetts', spend: '1700.00', actions: [{ action_type: 'leadgen.other', value: '116' }] },
  { adset_id: 's1', adset_name: 'TARGET', region: 'Florida', spend: '148.00', actions: [{ action_type: 'leadgen.other', value: '8' }] },
];

let sentBody = null;
const calls = [];
globalThis.fetch = async (url, init) => {
  const u = String(url);
  calls.push(u);
  if (u.includes('/messages')) {
    sentBody = JSON.parse(init.body);
    return { ok: true, status: 200, json: async () => ({ messages: [{ id: 'wamid.TEST' }] }) };
  }
  const q = new URL(u);
  const p = q.pathname;
  const params = q.searchParams;
  let data = [];
  if (p.endsWith('/campaigns')) {
    data = [{ id: '1', name: 'ESP CAMPAIGN 043', status: 'ACTIVE', effective_status: 'ACTIVE', daily_budget: '13200', objective: 'OUTCOME_LEADS' },
            { id: '2', name: 'Antiga', status: 'PAUSED', effective_status: 'PAUSED' }];
  } else if (p.includes('/adsets')) {
    data = [{ id: 's1', name: 'TARGET', effective_status: 'ACTIVE' }];
  } else if (p.includes('/ads')) {
    data = [{ id: 'a1', name: 'Mafe/Juan Rent', effective_status: 'ACTIVE', adset_id: 's1' },
            { id: 'a2', name: 'Mafe Rent', effective_status: 'ACTIVE', adset_id: 's1' }];
  } else if (p.includes('/insights')) {
    const level = params.get('level');
    const breakdowns = params.get('breakdowns') || '';
    const fields = params.get('fields') || '';
    if (params.get('time_increment') === '1') data = days;
    else if (fields.includes('learning_stage_info')) data = [{ adset_id: 's1', adset_name: 'TARGET', spend: '1848.00', learning_stage_info: { status: 'SUCCESS' }, actions: [{ action_type: 'leadgen.other', value: '124' }] }];
    else if (breakdowns.includes('region')) data = adsetRows;
    else if (breakdowns) data = [];
    else if (level === 'ad') data = adRows;
    else if (level === 'adset') data = [{ adset_id: 's1', adset_name: 'TARGET', spend: '1848.00', actions: [{ action_type: 'leadgen.other', value: '124' }] }];
    else data = [campaignRow];
  }
  return { ok: true, status: 200, json: async () => ({ data }) };
};

const { buildDigest } = await import('../lib/alerts.js');
const { sendWhatsApp, whatsappConfigured, alertTo, trim } = await import('../lib/whatsapp.js');

let fail = 0;
const check = (ok, label, extra) => { if (!ok) fail++; console.log((ok ? '✓ ' : '✗ ') + label + (extra ? ' — ' + extra : '')); };

check(whatsappConfigured(), 'WhatsApp se dá por configurado com as variáveis mínimas');
check(alertTo() === '16175550100', 'número normalizado para só dígitos', alertTo());

const digest = await buildDigest({ onlyIfNews: false });
console.log('\n--- resumo montado ---\n' + digest.text + '\n----------------------');
check(!!digest.text, 'o resumo saiu');
check(digest.text.includes('ESP CAMPAIGN 043'), 'cita a campanha ativa');
check(!digest.text.includes('Antiga'), 'ignora campanha pausada');
check(/custo por lead/.test(digest.text) || /Mafe Rent/.test(digest.text), 'aponta o problema encontrado');
check(digest.level === 'bad' || digest.level === 'warn', 'classifica a gravidade', digest.level);

const out = await sendWhatsApp(digest.text);
check(out.id === 'wamid.TEST', 'envio chegou ao provedor');
check(sentBody && sentBody.to === '16175550100', 'foi para o número de ALERT_TO', sentBody && sentBody.to);
check(sentBody && sentBody.type === 'text', 'sem WHATSAPP_TEMPLATE, manda texto livre');

process.env.WHATSAPP_TEMPLATE = 'resumo_campanhas';
await sendWhatsApp(digest.text);
check(sentBody.type === 'template' && sentBody.template.name === 'resumo_campanhas', 'com WHATSAPP_TEMPLATE, manda pelo modelo');
check(sentBody.template.components[0].parameters[0].text.length <= 900, 'o corpo respeita o limite do modelo');

check(trim('a'.repeat(2000), 100).length <= 100, 'texto longo é cortado');

// nada verde deve virar mensagem quando o pedido é "só se tiver novidade"
const quiet = await buildDigest({ onlyIfNews: true });
check(quiet.text !== null, 'com problema aberto, o modo "só novidade" ainda envia');

console.log(fail ? '\n' + fail + ' VERIFICAÇÃO(ÕES) FALHOU' : '\nTudo certo.');
process.exit(fail ? 1 : 0);
