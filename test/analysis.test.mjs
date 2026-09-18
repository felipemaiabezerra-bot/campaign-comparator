import { buildAnalysis } from '../lib/analysis.js';
const TODAY='2026-09-18';
const D=(n,f)=>{const o=[];for(let i=n;i>=1;i--){const d=new Date(TODAY+'T12:00:00');d.setDate(d.getDate()-i);const ds=d.toISOString().slice(0,10);const r=f(i);
 o.push({date_start:ds,amount_spent:'US$'+r.s.toFixed(2).replace('.',',')+' USD',impressions:String(r.i||4000),clicks:String(r.c||130),results:r.l?{indicator:'actions:leadgen.other',values:[{value:String(r.l)}]}:{indicator:'actions:leadgen.other',value:'Not available'}});}return o;};
const T=(o)=>[Object.assign({id:'1',name:'ESP 043',effective_status:'ACTIVE',daily_budget:'US$132,00 USD',amount_spent:'US$1.848,00 USD',impressions:'56000',reach:'40000',frequency:'1.40',clicks:'1820',ctr:'3,25%',results:{indicator:'actions:leadgen.other',values:[{value:'126'}]},cost_per_result:{value:'US$14,67 USD'}},o||{})];
const adsets=[{id:'s1',name:'TARGET',effective_status:'ACTIVE',region:'Massachusetts',amount_spent:'US$1.700,00 USD',results:{indicator:'actions:leadgen.other',values:[{value:'118'}]}},
 {id:'s1',name:'TARGET',effective_status:'ACTIVE',region:'Florida',amount_spent:'US$148,00 USD',results:{indicator:'actions:leadgen.other',values:[{value:'8'}]}}];
const adsOK=[{id:'a1',name:'Mafe/Juan Rent',effective_status:'ACTIVE',amount_spent:'US$1.600,00 USD',results:{indicator:'actions:leadgen.other',values:[{value:'150'}]},cost_per_result:{value:'US$10,67 USD'}}];
const adsWaste=adsOK.concat([{id:'a2',name:'Mafe Rent',effective_status:'ACTIVE',amount_spent:'US$248,00 USD',results:{indicator:'actions:leadgen.other',values:[{value:'8'}]},cost_per_result:{value:'US$31,00 USD'}}]);
const learnDone=[{id:'s1',name:'TARGET',effective_status:'ACTIVE',learning_stage_info:{status:'SUCCESS'}}];
const learnIn=[{id:'s1',name:'TARGET',effective_status:'ACTIVE',learning_stage_info:{status:'LEARNING'}}];
const SC={
 saudavel:{daily:D(14,()=>({s:132,l:9})),totals:T(),learn:learnDone,ads:adsOK,adsets,places:[]},
 subindo:{daily:D(14,(i)=>({s:132,l:i<=3?4:10})),totals:T(),learn:learnDone,ads:adsOK,adsets,places:[]},
 saturado:{daily:D(14,()=>({s:132,l:9})),totals:T({frequency:'3.10'}),learn:learnDone,ads:adsOK,adsets,places:[]},
 caro:{daily:D(14,()=>({s:132,l:9})),totals:T(),learn:learnDone,ads:adsWaste,adsets,places:[]},
 aprendendo:{daily:D(6,()=>({s:132,l:3})),totals:T({frequency:'1.10'}),learn:learnIn,ads:adsOK,adsets,places:[]},
};
const EXPECT={saudavel:{v:'ok',raise:true},subindo:{v:'bad',raise:false},saturado:{v:'bad',raise:false},caro:{v:'warn',raise:true},aprendendo:{v:'warn',raise:false}};
let fail=0;
for(const [k,d] of Object.entries(SC)){
  const a=buildAnalysis(d,{target:null,today:TODAY});
  const ok=a.verdict.level===EXPECT[k].v && a.budget.canRaise===EXPECT[k].raise;
  if(!ok) fail++;
  console.log((ok?'✓':'✗')+' '+k.padEnd(11)+' veredito='+a.verdict.level+' (esperado '+EXPECT[k].v+')  subirOrçamento='+a.budget.canRaise+' (esperado '+EXPECT[k].raise+')');
  console.log('   sinais: '+a.signals.map(s=>s.key+'='+s.level).join(' '));
  console.log('   plano : '+a.actions.map(x=>x.code).join(' → '));
}
// meta de custo por lead entra como bloqueio
const withTarget=buildAnalysis(SC.saudavel,{target:10,today:TODAY});
console.log((withTarget.budget.canRaise===false?'✓':'✗')+' meta de US$10 com custo real de US$14,67 bloqueia o aumento — blockers: '+withTarget.budget.blockers.join(','));
// dia de hoje não entra na conta
const withToday=JSON.parse(JSON.stringify(SC.saudavel));
withToday.daily.push({date_start:TODAY,amount_spent:'US$5,00 USD',impressions:'100',clicks:'3',results:{indicator:'actions:leadgen.other',value:'Not available'}});
const a2=buildAnalysis(withToday,{target:null,today:TODAY});
const a1=buildAnalysis(SC.saudavel,{target:null,today:TODAY});
console.log((Math.abs(a2.cpl-a1.cpl)<0.001?'✓':'✗')+' o dia parcial de hoje não mexe no custo por lead ('+a1.cpl.toFixed(2)+' vs '+a2.cpl.toFixed(2)+')');
console.log(fail? '\n'+fail+' CENÁRIO(S) FORA DO ESPERADO' : '\nTodos os cenários bateram.');
