// Verifica o orçamento de tempo: corta a chamada, nomeia o erro e para de paginar.
process.env.META_ACCESS_TOKEN='fake'; process.env.META_AD_ACCOUNT_ID='123';
process.env.META_BUDGET_MS='1200'; process.env.META_CALL_TIMEOUT_MS='400';
let fail=0; const check=(ok,l,x)=>{ if(!ok) fail++; console.log((ok?'✓ ':'✗ ')+l+(x?' — '+x:'')); };

const { runQuery, __budget } = await import('../lib/meta.js');

// 1. chamada que nunca responde → erro 'timeout', não 'server_unavailable'
globalThis.fetch = (url, opt) => new Promise((_, rej) => {
  opt.signal.addEventListener('abort', () => { const e=new Error('aborted'); e.name='AbortError'; rej(e); });
});
let code=null;
try { await runQuery({ level:'campaign', fields:['name','effective_status'] }); } catch(e){ code=e.code; }
check(code==='timeout', "Graph API muda → erro nomeado 'timeout'", String(code));

// 2. paginação para quando o prazo acaba
let pages=0;
globalThis.fetch = async () => { pages++; await new Promise(r=>setTimeout(r,250));
  return { ok:true, status:200, json: async()=>({ data:[{id:'c'+pages,name:'C'+pages,effective_status:'ACTIVE'}],
    paging:{ next:'http://x', cursors:{ after:'cur'+pages } } }) }; };
pages=0;
try { await runQuery({ level:'campaign', fields:['name','effective_status'] }); } catch(e){ /* ok */ }
check(pages>0 && pages<=4, 'para de paginar quando o prazo acaba, em vez de ir até o limite de 12', pages+' páginas');

// 3. sem orçamento definido (cron, teste) não limita
check(__budget.timeLeft()===Infinity, 'fora de um pedido não existe prazo — o cron não é cortado');

console.log(fail? '\n'+fail+' FALHOU' : '\nTudo certo.');
process.exit(fail?1:0);
