// Funil por agente: classificação de etapas e agregação em crmSummary,
// com o GoHighLevel simulado (fetch falso). Roda com: node test/agents.test.mjs
import assert from 'node:assert/strict';

process.env.GHL_API_TOKEN = 'teste';
process.env.GHL_LOCATION_ID = 'loc1';

const { stageLevel, stageRules, crmSummary, fillDaily } = await import('../lib/ghl.js');

// ---- regras de etapa ----
const r = stageRules();
assert.equal(stageLevel('Documentos recebidos', 'open', r), 'advanced');
assert.equal(stageLevel('Pré-aprovação em análise', 'open', r), 'advanced');
assert.equal(stageLevel('Pré-Aprovado', 'open', r), 'closed');
assert.equal(stageLevel('Closed', 'open', r), 'closed');
assert.equal(stageLevel('Novo lead', 'won', r), 'closed');
assert.equal(stageLevel('Novo lead', 'open', r), null);
assert.equal(stageLevel('', 'lost', r), null);

process.env.GHL_ADVANCED_STAGES = 'qualificado';
process.env.GHL_CLOSED_STAGES = 'assinado';
assert.equal(stageLevel('Qualificado', 'open'), 'advanced');
assert.equal(stageLevel('Documentos', 'open'), null);
assert.equal(stageLevel('Contrato assinado', 'open'), 'closed');
delete process.env.GHL_ADVANCED_STAGES;
delete process.env.GHL_CLOSED_STAGES;

// ---- agregação ----
const now = new Date().toISOString();
const contacts = [
  { id: 'c1', firstName: 'Ana', dateAdded: now, assignedTo: 'u1', tags: [] },
  { id: 'c2', firstName: 'Bia', dateAdded: now, assignedTo: 'u1', tags: [] },
  { id: 'c3', firstName: 'Caio', dateAdded: now, assignedTo: 'u1', tags: [] },
  { id: 'c4', firstName: 'Dani', dateAdded: now, assignedTo: 'u2', tags: [] },
  { id: 'c5', firstName: 'Edu', dateAdded: now, tags: [] },
];
const opps = [
  { id: 'o1', contactId: 'c1', pipelineStageId: 's1', status: 'open', createdAt: now },
  { id: 'o2', contactId: 'c2', pipelineStageId: 's2', status: 'open', createdAt: now },
  { id: 'o3', contactId: 'c3', pipelineStageId: 's3', status: 'open', createdAt: now },
  { id: 'o3b', contactId: 'c3', pipelineStageId: 's2', status: 'open', createdAt: now },
  { id: 'o4', contactId: 'c4', pipelineStageId: 's1', status: 'won', createdAt: now },
];
const pipelines = [{ name: 'Vendas', stages: [{ id: 's1', name: 'Novo' }, { id: 's2', name: 'Documentos' }, { id: 's3', name: 'Pré-aprovado' }] }];
const users = [{ id: 'u1', firstName: 'Rita' }, { id: 'u2', firstName: 'Léo' }];

globalThis.fetch = async (url) => {
  const u = new URL(url);
  let body = {};
  if (u.pathname === '/contacts/search') body = { contacts };
  else if (u.pathname === '/opportunities/search') body = { opportunities: opps, meta: {} };
  else if (u.pathname === '/opportunities/pipelines') body = { pipelines };
  else if (u.pathname === '/users/') body = { users };
  return { ok: true, status: 200, text: async () => JSON.stringify(body) };
};

const d = await crmSummary({ date_preset: 'last_7d' });
const by = Object.fromEntries(d.agents.map((a) => [a.agentId || '', a]));
assert.equal(by.u1.name, 'Rita');
assert.equal(by.u1.contacts, 3);
assert.equal(by.u1.withOpportunity, 3);
assert.equal(by.u1.advanced, 2, 'c2 (documentos) e c3 (pré-aprovado) avançaram');
assert.equal(by.u1.closed, 1, 'só c3 fechou, contado uma vez apesar de 2 oportunidades');
assert.equal(by.u2.advanced, 1, 'oportunidade ganha conta como avançou');
assert.equal(by.u2.closed, 1);
assert.equal(by[''].contacts, 1);
assert.equal(by[''].advanced, 0);
assert.deepEqual(d.stageBuckets.advanced, ['Documentos']);
assert.deepEqual(d.stageBuckets.closed, ['Pré-aprovado']);
assert.deepEqual(d.stageBuckets.unmatched, ['Novo']);
const c3 = d.leads.find((l) => l.id === 'c3');
assert.equal(c3.advanced, true);
assert.equal(c3.closed, true);

// ---- série diária ----
const mv = new Map([['2026-03-02', { contacts: 2, pipeline: 1 }], ['2026-03-05', { contacts: 1, pipeline: 3 }]]);
const past = fillDaily(mv, '2026-03-01', '2026-03-07', '2026-03-20');
assert.deepEqual(past.map((x) => x.pipeline), [0, 1, 0, 0, 3, 0, 0], 'dias vazios entram com zero');
assert.ok(past.every((x) => !x.partial), 'período encerrado não tem dia parcial');
const cur = fillDaily(mv, '2026-03-01', '2026-03-31', '2026-03-06');
assert.equal(cur.length, 6, 'não passa de hoje');
assert.deepEqual(cur.filter((x) => x.partial).map((x) => x.day), ['2026-03-06']);
assert.equal(fillDaily(mv, undefined, '2026-03-07', '2026-03-20')[0].day, '2026-03-02');
assert.equal(fillDaily(mv, '2026-03-03', '2026-03-07', '2026-03-20')[0].day, '2026-03-02', 'lead da véspera não se perde');
assert.deepEqual(fillDaily(new Map(), undefined, '2026-03-07', '2026-03-20'), []);
assert.equal(fillDaily(new Map(), '2026-03-01', '2026-03-07', '2026-03-20').length, 7);

// pelo crmSummary: o total bate e "desde o início" não volta até 2020
assert.ok(d.daily.length >= 6 && d.daily.length <= 8);
assert.equal(d.daily.reduce((s, x) => s + x.pipeline, 0), opps.length);
assert.equal(d.daily.filter((x) => x.partial).length, 1);
const all = await crmSummary({ date_preset: 'maximum' });
assert.equal(all.daily.length, 1);

console.log('agents.test: ok');
