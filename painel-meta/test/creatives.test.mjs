// Agrupamento por criativo (Graph API simulada) e regras de ranking.
process.env.META_ACCESS_TOKEN = 'fake';
process.env.META_AD_ACCOUNT_ID = '1323854968064258';

const EXTRA = [];
const vv = (n) => [{ action_type: 'video_view', value: String(n) }];
const ads = [
  { id: 'a1', name: 'Mafe/Juan Rent', effective_status: 'ACTIVE', campaign_id: 'c1', campaign: { name: 'ESP CAMPAIGN 043' }, creative: { id: 'cr-video', name: 'Vídeo Mafe/Juan', video_id: 'v1', thumbnail_url: 'https://cdn/thumb1.jpg', object_type: 'VIDEO' } },
  { id: 'a2', name: 'Mafe/Juan Rent (cópia 042)', effective_status: 'PAUSED', campaign_id: 'c2', campaign: { name: 'ESP CAMPAIGN 042' }, creative: { id: 'cr-video', name: 'Vídeo Mafe/Juan', video_id: 'v1', thumbnail_url: 'https://cdn/thumb1.jpg', object_type: 'VIDEO' } },
  { id: 'a3', name: 'Mafe Rent', effective_status: 'ACTIVE', campaign_id: 'c1', campaign: { name: 'ESP CAMPAIGN 043' }, creative: { id: 'cr-img', name: 'Imagem Mafe', image_url: 'https://cdn/img.jpg', object_type: 'PHOTO' } },
  { id: 'a4', name: 'Sem entrega', effective_status: 'PAUSED', campaign_id: 'c1', creative: { id: 'cr-x', name: 'x', image_url: 'https://cdn/x.jpg' } },
  // sem thumbnail_url: só o hash da imagem
  { id: 'a5', name: 'Imagem por hash', effective_status: 'ACTIVE', campaign_id: 'c1', creative: { id: 'cr-hash', name: 'Hash', object_story_spec: { link_data: { image_hash: 'abc123' } } } },
  // sem thumbnail_url: vídeo dentro de object_story_spec
  { id: 'a6', name: 'Vídeo em OSS', effective_status: 'ACTIVE', campaign_id: 'c1', creative: { id: 'cr-oss', name: 'OSS', object_story_spec: { video_data: { video_id: 'v9' } } } },
  // sem nada além da publicação
  { id: 'a7', name: 'Só post', effective_status: 'ACTIVE', campaign_id: 'c1', creative: { id: 'cr-post', name: 'Post', effective_object_story_id: '111_222' } },
];
/*INS*/ [
  { ad_id: 'a5', spend: '60.00', impressions: '2000', reach: '1800', clicks: '40', actions: [{ action_type: 'leadgen.other', value: '4' }] },
  { ad_id: 'a6', spend: '60.00', impressions: '2000', reach: '1800', clicks: '40', actions: [{ action_type: 'leadgen.other', value: '4' }] },
  { ad_id: 'a7', spend: '60.00', impressions: '2000', reach: '1800', clicks: '40', actions: [{ action_type: 'leadgen.other', value: '4' }] },
].forEach((r) => EXTRA.push(r));
const insights = [
  { ad_id: 'a1', spend: '1400.00', impressions: '40000', reach: '28000', clicks: '1300', inline_link_clicks: '900', actions: [{ action_type: 'leadgen.other', value: '110' }, { action_type: 'video_view', value: '12000' }],
    video_play_actions: vv(15000), video_thruplay_watched_actions: vv(5000), video_p50_watched_actions: vv(6000), video_p100_watched_actions: vv(2000), video_avg_time_watched_actions: vv(9) },
  { ad_id: 'a2', spend: '200.00', impressions: '6000', reach: '5000', clicks: '150', inline_link_clicks: '100', actions: [{ action_type: 'leadgen.other', value: '14' }, { action_type: 'video_view', value: '1500' }],
    video_play_actions: vv(2000), video_thruplay_watched_actions: vv(600), video_p50_watched_actions: vv(700), video_p100_watched_actions: vv(250), video_avg_time_watched_actions: vv(8) },
  { ad_id: 'a3', spend: '248.00', impressions: '9000', reach: '4000', clicks: '200', inline_link_clicks: '120', actions: [{ action_type: 'leadgen.other', value: '8' }] },
];
const calls = {};
globalThis.fetch = async (url) => {
  const u = new URL(String(url));
  const p = u.pathname;
  let data = [];
  if (p.endsWith('/ads')) {
    const f = u.searchParams.get('fields') || '';
    if (!f.includes('thumbnail_width(480)')) throw new Error('faltou pedir miniatura maior');
    data = ads;
  } else if (p.endsWith('/insights')) {
    const f = u.searchParams.get('fields') || '';
    if (!f.includes('video_thruplay_watched_actions')) throw new Error('faltou pedir métricas de vídeo');
    data = insights.concat(EXTRA);
  } else if (p.endsWith('/adimages')) {
    const hashes = JSON.parse(u.searchParams.get('hashes'));
    calls.adimages = hashes;
    data = hashes.map((h) => ({ hash: h, url: 'https://cdn/hash-' + h + '.jpg' }));
  } else if (u.searchParams.get('ids')) {
    const ids = u.searchParams.get('ids').split(',');
    const f = u.searchParams.get('fields');
    calls.ids = (calls.ids || []).concat(ids);
    const out = {};
    ids.forEach((id) => { out[id] = f === 'picture' ? { picture: 'https://cdn/video-' + id + '.jpg' } : { full_picture: 'https://cdn/post-' + id + '.jpg' }; });
    return { ok: true, status: 200, json: async () => out };
  }
  return { ok: true, status: 200, json: async () => ({ data }) };
};

const { runQuery } = await import('../lib/meta.js');
const { rankCreatives } = await import('../lib/analysis.js');
let fail = 0;
const check = (ok, label, extra) => { if (!ok) fail++; console.log((ok ? '✓ ' : '✗ ') + label + (extra ? ' — ' + extra : '')); };

const rows = await runQuery({ creatives: true, date_preset: 'last_14d' });
check(rows.length === 5, 'criativo sem entrega fica de fora; os outros viram uma linha por criativo', rows.length + ' linhas');
const byId = (id) => rows.find((r) => r.creative_id === id);
check(byId('cr-hash').thumbnail === 'https://cdn/hash-abc123.jpg', 'imagem só com hash: miniatura resolvida em act_X/adimages');
check(byId('cr-oss').thumbnail === 'https://cdn/video-v9.jpg' && byId('cr-oss').type === 'video', 'vídeo em object_story_spec: miniatura pelo /?ids=&fields=picture, e reconhecido como vídeo');
check(byId('cr-post').thumbnail === 'https://cdn/post-111_222.jpg', 'só com a publicação: miniatura pelo full_picture do post');
check(!calls.ids.includes('v1'), 'não vai buscar miniatura de quem já tinha (o vídeo v1 não entrou na busca)');
check(rows.every((r) => r._hints === undefined), 'as pistas internas não vazam para a tela');
const vid = rows.find((r) => r.creative_id === 'cr-video');
check(vid && vid.type === 'video', 'reconhece vídeo pelo video_id');
check(vid.ads.length === 2 && vid.campaigns.length === 2, 'o mesmo vídeo em duas campanhas vira uma linha com as duas', vid.campaigns.map((c) => c.name).join(' + '));
check(vid.spend === 1600 && vid.leads === 124, 'soma gasto e leads dos dois anúncios', vid.spend + ' / ' + vid.leads);
check(vid.views3s === 13500 && vid.thruplay === 5600 && vid.p100 === 2250, 'soma as métricas de vídeo', vid.views3s + ' / ' + vid.thruplay + ' / ' + vid.p100);
check(vid.active_ads === 1, 'conta só o anúncio ativo');
check(Math.abs(vid.frequency - 46000 / 33000) < 0.001, 'frequência recalculada = impressões ÷ alcance somados');
const img = rows.find((r) => r.creative_id === 'cr-img');
check(img && img.type === 'image' && img.thumbnail === 'https://cdn/img.jpg', 'imagem usa image_url como miniatura');
check(vid.thumbnail === 'https://cdn/thumb1.jpg', 'vídeo usa thumbnail_url');

const rk = rankCreatives(rows);
check(Math.abs(rk.avgCpl - 2028 / 144) < 0.01, 'média geral = gasto total ÷ leads totais', rk.avgCpl.toFixed(2));
check(vid.cpl < rk.avgCpl && rk.list[0].creative_id === 'cr-video', 'o vídeo mais barato fica no topo');
const v = rk.list.find((g) => g.creative_id === 'cr-video'), i = rk.list.find((g) => g.creative_id === 'cr-img');
check(v.verdict === 'scale' || v.verdict === 'keep', 'vídeo a ' + v.cpl.toFixed(2) + ' contra média ' + rk.avgCpl.toFixed(2) + ' → ' + v.verdict);
check(i.verdict === 'replace', 'imagem a ' + i.cpl.toFixed(2) + ' (+' + Math.round(i.vsAvg) + '%) → trocar');
check(Math.round(v.hook) === 29 && Math.round(v.hold) === 41, 'gancho e retenção do vídeo', Math.round(v.hook) + '% / ' + Math.round(v.hold) + '%');
check(v.flags.includes('strong_hook') && v.flags.includes('strong_hold'), 'gancho forte e segura até o fim');
check(rk.video.cpl < rk.image.cpl && rk.video.count === 2 && rk.image.count === 3, 'comparação vídeo × imagem', rk.video.cpl.toFixed(2) + ' vs ' + rk.image.cpl.toFixed(2));
check(rk.best && rk.best.creative_id === 'cr-video' && rk.worst && rk.worst.creative_id === 'cr-img', 'melhor e pior identificados');

// poucos leads não é julgado
const few = rankCreatives([{ creative_id: 'z', type: 'image', spend: 50, leads: 2, cpl: 25, impressions: 500, clicks: 10, reach: 400 }, { creative_id: 'y', type: 'image', spend: 500, leads: 50, cpl: 10, impressions: 5000, clicks: 100, reach: 4000 }]);
check(few.list.find((g) => g.creative_id === 'z').verdict === 'few', 'criativo com 2 leads recebe "poucos dados", não "trocar"');
// cansaço rebaixa "escalar" para "bom, mas cansando"
const tired = rankCreatives([{ creative_id: 'a', type: 'video', spend: 500, leads: 60, cpl: 8.33, impressions: 20000, reach: 6000, clicks: 500, views3s: 6000, thruplay: 2500, p100: 800 }, { creative_id: 'b', type: 'video', spend: 500, leads: 30, cpl: 16.7, impressions: 20000, reach: 15000, clicks: 400, views3s: 5000, thruplay: 1500, p100: 500 }]);
check(tired.list.find((g) => g.creative_id === 'a').verdict === 'refresh', 'barato mas com frequência 3,3 → "bom, mas cansando"');

// player: ids dos vídeos e publicação chegam na tela
check(JSON.stringify(vid.video_ids) === '["v1"]', 'vídeo leva a lista de ids para o player', JSON.stringify(vid.video_ids));
check(JSON.stringify(byId('cr-oss').video_ids) === '["v9"]', 'vídeo dentro de object_story_spec também vira id do player');
check(byId('cr-post').story === '111_222', 'a publicação fica guardada como plano B');

// player: endereço do arquivo pedido na hora
{
  const { fetchVideoSource } = await import('../lib/meta.js');
  const seen = [];
  const orig = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const u = new URL(String(url)); seen.push(u.pathname.split('/').pop() + '?' + u.searchParams.get('fields'));
    if (u.pathname.endsWith('/1394407099467461')) return { ok: true, status: 200, json: async () => ({ id: '1394407099467461', source: 'https://video.cdn/x.mp4', permalink_url: '/TowerHomeLoans/videos/1394407099467461/', length: 20.1 }) };
    if (u.pathname.endsWith('/2117443969201777')) return { ok: true, status: 200, json: async () => ({ id: '2117443969201777', permalink_url: '/TowerHomeLoans/videos/2117443969201777/' }) };
    if (u.pathname.endsWith('/5550000001')) return { ok: false, status: 400, json: async () => ({ error: { code: 10, message: 'no permission' } }) };
    if (u.pathname.endsWith('/472363819282186_122219923460546092')) return { ok: true, status: 200, json: async () => ({ permalink_url: 'https://www.facebook.com/TowerHomeLoans/posts/1' }) };
    return { ok: false, status: 404, json: async () => ({ error: { message: 'x' } }) };
  };
  const a = await fetchVideoSource('1394407099467461');
  check(a.source === 'https://video.cdn/x.mp4' && a.permalink === 'https://www.facebook.com/TowerHomeLoans/videos/1394407099467461/', 'vídeo com arquivo: source + link absoluto do Facebook');
  const n0 = seen.length; await fetchVideoSource('1394407099467461');
  check(seen.length === n0, 'segunda vez sai do cache, sem nova consulta');
  const b = await fetchVideoSource('2117443969201777');
  check(b.source === null && /facebook\.com/.test(b.permalink), 'sem arquivo: devolve só o link para abrir no Facebook');
  const c = await fetchVideoSource('5550000001', '472363819282186_122219923460546092');
  check(c.source === null && c.permalink === 'https://www.facebook.com/TowerHomeLoans/posts/1', 'vídeo recusado pela Meta: cai no link da publicação');
  let bad = false; try { await fetchVideoSource('../me'); } catch (e) { bad = true; }
  let bad2 = false; try { await fetchVideoSource('1394407099467461', 'x&access_token=1'); } catch (e) { bad2 = true; }
  check(bad && bad2, 'id ou publicação fora do formato são recusados antes de chamar a Meta');
  // nada responde: o link é montado pelos ids
  const d = await fetchVideoSource('7770000001', '472363819282186_999');
  check(d.source === null && d.permalink === 'https://www.facebook.com/watch/?v=7770000001' && d.why.some((w) => w.startsWith('vídeo:')) && d.why.some((w) => w.startsWith('publicação:')), 'Meta recusa tudo: link montado pelo id e os motivos devolvidos', d.why.join(' | '));
  // publicação com o arquivo no anexo
  globalThis.fetch = async (url) => {
    const u = new URL(String(url));
    if (u.pathname.endsWith('/7770000002')) return { ok: false, status: 400, json: async () => ({ error: { code: 100, message: 'Unsupported get request' } }) };
    if (u.pathname.endsWith('/1_2')) return { ok: true, status: 200, json: async () => ({ permalink_url: 'https://www.facebook.com/x/posts/2', attachments: { data: [{ type: 'video_inline', media: { source: 'https://video.cdn/y.mp4' } }] } }) };
    return { ok: false, status: 404, json: async () => ({ error: { message: 'x' } }) };
  };
  const e = await fetchVideoSource('7770000002', '1_2');
  check(e.source === 'https://video.cdn/y.mp4' && e.permalink === 'https://www.facebook.com/x/posts/2', 'vídeo recusado mas a publicação traz o arquivo no anexo');
  // vídeo recusado com o token do sistema, liberado com o token da Página
  globalThis.fetch = async (url) => {
    const u = new URL(String(url)); const t = u.searchParams.get('access_token');
    if (u.pathname.endsWith('/me/accounts')) return { ok: true, status: 200, json: async () => ({ data: [{ id: '472363819282186', name: 'Tower Homeloans.esp', access_token: 'PAGE_TOKEN' }] }) };
    if (u.pathname.endsWith('/7770000003')) {
      if (t === 'PAGE_TOKEN') return { ok: true, status: 200, json: async () => ({ source: 'https://video.cdn/z.mp4', permalink_url: '/TowerHomeLoans/videos/7770000003/' }) };
      return { ok: false, status: 400, json: async () => ({ error: { code: 10, message: '(#10) Application does not have permission for this action' } }) };
    }
    return { ok: false, status: 404, json: async () => ({ error: { message: 'x' } }) };
  };
  const f = await fetchVideoSource('7770000003');
  check(f.source === 'https://video.cdn/z.mp4' && !JSON.stringify(f).includes('PAGE_TOKEN'), 'recusado com o token do sistema, toca com o token da Página — e o token da Página não vai para a tela');
  // arquivo negado até com o token da Página → prévia do anúncio
  globalThis.fetch = async (url) => {
    const u = new URL(String(url));
    if (u.pathname.endsWith('/120251626137570548/previews')) return { ok: true, status: 200, json: async () => ({ data: [{ body: '<iframe src="https://business.facebook.com/ads/api/preview_iframe.php?d=AQ&amp;t=AQ" width="335"></iframe>' }] }) };
    if (u.pathname.endsWith('/me/accounts')) return { ok: true, status: 200, json: async () => ({ data: [] }) };
    return { ok: false, status: 400, json: async () => ({ error: { code: 10, message: '(#10) Application does not have permission for this action' } }) };
  };
  const g = await fetchVideoSource('7770000004', null, '120251626137570548');
  check(g.source === null && g.preview === 'https://business.facebook.com/ads/api/preview_iframe.php?d=AQ&t=AQ', 'arquivo negado: usa a prévia do anúncio (iframe da Meta)', g.preview);
  let bad3 = false; try { await fetchVideoSource('7770000004', null, 'abc'); } catch (e) { bad3 = true; }
  check(bad3, 'id de anúncio fora do formato é recusado');
  globalThis.fetch = orig;
  const { cleanCreativeName } = await import('../lib/meta.js');
  check(cleanCreativeName('Empiece gratis — Por tiempo limitado 2026-09-11-30d566d86ec1b3fd5b2de212098763dc') === 'Empiece gratis — Por tiempo limitado', 'nome do criativo sem o sufixo automático da Meta');
}

// ---------------- nota, vencedores e filtros (v21) ----------------
{
  const { rankCreatives, pctRank } = await import('../lib/analysis.js');

  // pctRank: 100 = melhor do grupo; empate fica no meio
  const near = (a, b) => Math.abs(a - b) < 0.01;
  // percentil clássico: o próprio valor conta meio ponto, então o melhor de 3 dá 83, não 100
  check(near(pctRank([10, 20, 30], 10, true), 83.33), 'pctRank: o menor custo fica no topo da faixa', String(pctRank([10, 20, 30], 10, true)));
  check(near(pctRank([10, 20, 30], 30, true), 16.67), 'pctRank: o maior custo fica no fundo da faixa', String(pctRank([10, 20, 30], 30, true)));
  check(pctRank([10, 20, 30], 10, true) > pctRank([10, 20, 30], 20, true), 'pctRank: menor é melhor quando lowerIsBetter');
  check(pctRank([1, 2, 3], 3, false) > pctRank([1, 2, 3], 1, false), 'pctRank: maior é melhor quando lowerIsBetter é falso');
  check(pctRank([10, 10], 10, true) === 50, 'pctRank: empate total fica em 50');
  check(pctRank([10], 10, true) === null, 'pctRank: um valor só não dá para ranquear');
  check(pctRank([10, 20], null, true) === null, 'pctRank: valor ausente não recebe posição');

  const rows = [
    // barato, CTR alto, gancho e retenção fortes → deve vencer
    { creative_id: 'win', name: 'Vencedor', type: 'video', spend: 300, leads: 30, impressions: 20000, reach: 15000,
      views3s: 6000, thruplay: 2400, p100: 1200, link_ctr: 3.2 },
    // caro e fraco → deve sair
    { creative_id: 'bad', name: 'Caro', type: 'video', spend: 400, leads: 8, impressions: 20000, reach: 9000,
      views3s: 2000, thruplay: 300, p100: 100, link_ctr: 1.1 },
    // no meio
    { creative_id: 'mid', name: 'Médio', type: 'image', spend: 200, leads: 14, impressions: 9000, reach: 7000, link_ctr: 2.0 },
    // sem volume para julgar
    { creative_id: 'few', name: 'Poucos', type: 'image', spend: 20, leads: 1, impressions: 800, reach: 700, link_ctr: 2.5 },
  ];
  const r = rankCreatives(rows);
  const by = Object.fromEntries(r.list.map((g) => [g.creative_id, g]));

  check(by.few.score === null && by.few.judged === false, 'criativo com menos de 3 leads não recebe nota');
  check(by.few.winner === false, 'sem nota, não é vencedor');
  check(by.win.score > by.mid.score && by.mid.score > by.bad.score, 'a nota ordena o bom acima do médio acima do ruim',
    [by.win.score, by.mid.score, by.bad.score].join(' > '));
  check(by.win.score >= 0 && by.win.score <= 100, 'a nota fica entre 0 e 100', String(by.win.score));
  check(by.win.winner === true, 'o barato com taxas fortes entra em vencedores');
  check(by.bad.winner === false, 'o caro não entra em vencedores');
  check(r.winners.length === 1 && r.winners[0].creative_id === 'win', 'winners traz só quem passou, ordenado pela nota');
  check(r.judgedCount === 3, 'judgedCount conta só quem tem leads suficientes', String(r.judgedCount));
  check(by.win.rank === 1, 'a melhor nota fica em primeiro no ranking', String(by.win.rank));
  check(by.few.rank === null, 'quem não tem nota não entra no ranking');

  // imagem não tem gancho nem retenção: a nota usa só custo por lead e CTR
  const kinds = by.mid.scoreParts.map((p) => p.key).sort().join(',');
  check(kinds === 'cpl,ctr', 'imagem pontua só por custo por lead e CTR', kinds);
  const vkinds = by.win.scoreParts.map((p) => p.key).sort().join(',');
  check(vkinds === 'cpl,ctr,hold,hook', 'vídeo pontua pelas quatro partes', vkinds);
  const wsum = by.win.scoreParts.reduce((s, p) => s + p.weight, 0);
  check(wsum === 100, 'os pesos do vídeo somam 100', String(wsum));

  // o piso de leads é configurável e muda quem é julgado
  const strict = rankCreatives(rows, { rules: { minLeads: 20 } });
  const sby = Object.fromEntries(strict.list.map((g) => [g.creative_id, g]));
  check(sby.mid.score === null && sby.win.score !== null, 'subir o mínimo de leads tira os de pouco volume da nota');
  check(strict.minLeads === 20, 'o mínimo usado volta no resultado para a tela explicar');

  // a nota de corte também é configurável
  const easy = rankCreatives(rows, { rules: { winnerScore: 1 } });
  check(easy.winners.length >= 2, 'baixar a nota de corte aumenta a lista de vencedores', String(easy.winners.length));

  // vencedor exige custo por lead no máximo na média, mesmo com nota alta
  const twoGood = rankCreatives([
    { creative_id: 'a', name: 'A', type: 'image', spend: 100, leads: 10, impressions: 5000, reach: 4000, link_ctr: 3 },
    { creative_id: 'b', name: 'B', type: 'image', spend: 300, leads: 10, impressions: 5000, reach: 4000, link_ctr: 1 },
  ], { rules: { winnerScore: 0 } });
  const tb = Object.fromEntries(twoGood.list.map((g) => [g.creative_id, g]));
  check(tb.a.winner === true && tb.b.winner === false, 'acima da média de custo por lead não é vencedor, mesmo com nota de corte zero');

  // lista vazia não quebra
  const empty = rankCreatives([]);
  check(empty.winners.length === 0 && empty.judgedCount === 0, 'período sem criativo não quebra o ranking');
}

// ---------------- recorte por posição no ranking (v21.2) ----------------
// A tela faz o recorte; aqui testamos a mesma regra sobre a saída do motor.
{
  const { rankCreatives } = await import('../lib/analysis.js');
  const mk = (id, spend, leads, ctr) => ({ creative_id: id, name: id, type: 'image', spend, leads,
    impressions: 5000, reach: 4000, link_ctr: ctr });
  const r = rankCreatives([
    mk('a', 100, 20, 3.0),  // melhor
    mk('b', 150, 20, 2.5),
    mk('c', 200, 20, 2.0),
    mk('d', 300, 20, 1.5),
    mk('e', 50, 1, 4.0),    // sem leads suficientes: sem nota, sem posição
  ]);

  // mesma função de recorte que renderCr usa
  const topN = (list, n) => {
    if (!(n > 0)) return list;
    const ranked = list.filter((g) => g.score != null).sort((x, y) => y.score - x.score).slice(0, n);
    const keep = new Set(ranked.map((g) => g.creative_id || g.name));
    return list.filter((g) => keep.has(g.creative_id || g.name));
  };

  const t3 = topN(r.list, 3).map((g) => g.creative_id).sort().join(',');
  check(t3 === 'a,b,c', 'top 3 devolve os três de melhor nota', t3);
  check(topN(r.list, 3).every((g) => g.rank <= 3), 'todos os do top 3 têm posição 1 a 3');
  check(!topN(r.list, 5).some((g) => g.creative_id === 'e'), 'quem não tem nota fica fora do recorte, mesmo pedindo top 5');
  check(topN(r.list, 0).length === r.list.length, 'ranking "todos" não recorta nada');
  check(topN(r.list, 99).length === 4, 'pedir mais do que existe devolve só quem tem nota', String(topN(r.list, 99).length));

  // recorte depois do filtro de tipo: top 2 entre vídeos, não os vídeos do top 2 geral
  const mix = rankCreatives([
    { creative_id: 'v1', name: 'v1', type: 'video', spend: 100, leads: 20, impressions: 20000, reach: 15000, views3s: 6000, thruplay: 2400, link_ctr: 3 },
    { creative_id: 'i1', name: 'i1', type: 'image', spend: 90, leads: 20, impressions: 5000, reach: 4000, link_ctr: 3.5 },
    { creative_id: 'v2', name: 'v2', type: 'video', spend: 220, leads: 20, impressions: 20000, reach: 15000, views3s: 3000, thruplay: 600, link_ctr: 1.5 },
  ]);
  const onlyVideo = mix.list.filter((g) => g.type === 'video');
  const topVideo = topN(onlyVideo, 1).map((g) => g.creative_id).join(',');
  check(topVideo === 'v1', 'com filtro de tipo, o recorte é entre os que sobraram', topVideo);

  // a posição continua sendo a geral, não a da lista filtrada
  const v1 = mix.list.find((g) => g.creative_id === 'v1');
  const i1 = mix.list.find((g) => g.creative_id === 'i1');
  check(v1.rank !== i1.rank && [1, 2, 3].includes(v1.rank), 'a posição no selo é a da conta inteira, não a do filtro');
}

console.log(fail ? '\n' + fail + ' VERIFICAÇÃO(ÕES) FALHOU' : '\nTudo certo.');
process.exit(fail ? 1 : 0);
