// Gerado a partir do painel construído no Claude. Lógica de UI em JS puro.
// Textos da interface: lib/i18n.js (português, espanhol, inglês).
import { makeI18n, detectLang, setLang, LANGS } from './i18n';
const MARKUP = "<div class=\"wrap\">\n<header>\n  <div class=\"eyebrow\">Tower Home Loans \u00b7 Meta Ads \u00b7 Conta Affiliate Marketing</div>\n  <h1>Painel de campanhas</h1>\n  <p class=\"sub\">Os n\u00fameros v\u00eam direto do Gerenciador de An\u00fancios e se atualizam sozinhos a cada 5 minutos enquanto a p\u00e1gina estiver aberta.</p>\n</header>\n\n<div class=\"tabs\" role=\"tablist\">\n  <button type=\"button\" class=\"tab active\" id=\"tabCmp\" role=\"tab\" aria-selected=\"true\">Comparar duas campanhas</button>\n  <button type=\"button\" class=\"tab\" id=\"tabAll\" role=\"tab\" aria-selected=\"false\">Vis\u00e3o geral da conta</button>\n  <button type=\"button\" class=\"tab an\" id=\"tabAn\" role=\"tab\" aria-selected=\"false\">An\u00e1lise da campanha</button>\n  <button type=\"button\" class=\"tab crm\" id=\"tabCrm\" role=\"tab\" aria-selected=\"false\">CRM \u00b7 GoHighLevel</button>\n  <label class=\"langsel\" for=\"selLang\"><span>Idioma</span><select id=\"selLang\" aria-label=\"Idioma\"></select></label>\n  <button type=\"button\" class=\"tab logout\" id=\"btnLogout\">Sair</button>\n</div>\n\n<div id=\"viewCmp\" class=\"view\">\n<div class=\"controls\">\n  <div class=\"ctl\"><label for=\"selA\"><i style=\"background:var(--a)\"></i>Campanha A</label><select id=\"selA\" disabled><option>Carregando campanhas\u2026</option></select></div>\n  <div class=\"ctl\"><label for=\"selB\"><i style=\"background:var(--b)\"></i>Campanha B</label><select id=\"selB\" disabled><option>Carregando campanhas\u2026</option></select></div>\n  <div class=\"ctl\"><label for=\"selP\">Per\u00edodo</label>\n    <select id=\"selP\">\n      <option value=\"maximum\" selected>Desde o in\u00edcio</option>\n      <option value=\"last_7d\">\u00daltimos 7 dias</option>\n      <option value=\"last_14d\">\u00daltimos 14 dias</option>\n      <option value=\"last_30d\">\u00daltimos 30 dias</option>\n      <option value=\"this_month\">Este m\u00eas</option>\n      <option value=\"last_month\">M\u00eas passado</option>\n    </select></div>\n  <div class=\"ctl\"><label>&nbsp;</label><button id=\"btnRefresh\" type=\"button\">Atualizar agora</button></div>\n</div>\n\n<div class=\"status\"><span id=\"stLive\"><span class=\"dot\"></span>Conectando ao Gerenciador\u2026</span><span id=\"stUpd\"></span></div>\n<div class=\"banner\" id=\"banner\" hidden></div>\n\n<div class=\"cmp\">\n  <table>\n    <thead><tr><th>M\u00e9trica</th><th id=\"hA\">A</th><th id=\"hB\">B</th><th>Diferen\u00e7a (B vs A)</th></tr></thead>\n    <tbody id=\"cmpBody\">\n      <tr><td colspan=\"4\" style=\"text-align:left;color:var(--ink-3)\">Aguardando dados\u2026</td></tr>\n    </tbody>\n  </table>\n  <div class=\"hint\">Verde = B melhor que A; vermelho = B pior. Para gasto e volume, a diferen\u00e7a \u00e9 s\u00f3 informativa.</div>\n</div>\n\n<div class=\"cols\">\n  <div class=\"col\" data-side=\"A\" id=\"colA\"></div>\n  <div class=\"col\" data-side=\"B\" id=\"colB\"></div>\n</div>\n</div><!-- /viewCmp -->\n\n<div id=\"viewAll\" class=\"view\" hidden>\n<div class=\"controls all\">\n  <div class=\"ctl\"><label for=\"selPO\">Per\u00edodo</label>\n    <select id=\"selPO\">\n      <option value=\"this_year\" selected>Este ano</option>\n      <option value=\"this_quarter\">Este trimestre</option>\n      <option value=\"last_quarter\">Trimestre passado</option>\n      <option value=\"this_month\">Este m\u00eas</option>\n      <option value=\"last_month\">M\u00eas passado</option>\n      <option value=\"last_30d\">\u00daltimos 30 dias</option>\n      <option value=\"last_90d\">\u00daltimos 90 dias</option>\n      <option value=\"last_year\">Ano passado</option>\n      <option value=\"maximum\">Desde o in\u00edcio</option>\n      <option value=\"custom\">Datas espec\u00edficas\u2026</option>\n    </select></div>\n  <div class=\"ctl range\" id=\"rangeBox\" hidden><label for=\"dtFrom\">De</label><input type=\"date\" id=\"dtFrom\"></div>\n  <div class=\"ctl range\" id=\"rangeBox2\" hidden><label for=\"dtTo\">At\u00e9</label><input type=\"date\" id=\"dtTo\"></div>\n  <div class=\"ctl\"><label>&nbsp;</label><button id=\"btnRefreshO\" type=\"button\">Atualizar agora</button></div>\n</div>\n<div class=\"status\"><span id=\"stLiveO\"><span class=\"dot\"></span>Aguardando\u2026</span><span id=\"stUpdO\"></span></div>\n<div class=\"banner\" id=\"bannerO\" hidden></div>\n<div id=\"allBody\"></div>\n</div><!-- /viewAll -->\n\n<div id=\"viewAn\" class=\"view anview\" hidden>\n<div class=\"controls an\">\n  <div class=\"ctl\"><label for=\"selAnC\">Campanha</label><select id=\"selAnC\" disabled><option>Carregando campanhas\u2026</option></select></div>\n  <div class=\"ctl\"><label for=\"selAnP\">Per\u00edodo</label>\n    <select id=\"selAnP\">\n      <option value=\"last_14d\" selected>\u00daltimos 14 dias</option>\n      <option value=\"last_7d\">\u00daltimos 7 dias</option>\n      <option value=\"last_30d\">\u00daltimos 30 dias</option>\n      <option value=\"this_month\">Este m\u00eas</option>\n      <option value=\"last_month\">M\u00eas passado</option>\n      <option value=\"maximum\">Desde o in\u00edcio</option>\n    </select></div>\n  <div class=\"ctl\"><label for=\"inAnT\">Custo por lead alvo</label><input id=\"inAnT\" type=\"number\" min=\"0\" step=\"0.5\" placeholder=\"opcional\"></div>\n  <div class=\"ctl\"><label>&nbsp;</label><button id=\"btnRefreshAn\" type=\"button\">Atualizar agora</button></div>\n</div>\n<div class=\"status\"><span id=\"stLiveAn\"><span class=\"dot\"></span>Aguardando\u2026</span><span id=\"stUpdAn\"></span></div>\n<div class=\"banner\" id=\"bannerAn\" hidden></div>\n<div id=\"anBody\"></div>\n</div><!-- /viewAn -->\n\n<div id=\"viewCrm\" class=\"view crmview\" hidden>\n<div class=\"crmhead\"><span class=\"badge\">CRM</span><div><h2>GoHighLevel</h2><p>O que aconteceu com os leads depois que eles sa\u00edram da Meta: funil, atendentes e receita. Os n\u00fameros desta aba v\u00eam do CRM, n\u00e3o do Gerenciador de An\u00fancios.</p></div></div>\n<div class=\"controls all\">\n  <div class=\"ctl\"><label for=\"selPC\">Per\u00edodo</label>\n    <select id=\"selPC\">\n      <option value=\"last_30d\" selected>\u00daltimos 30 dias</option>\n      <option value=\"last_7d\">\u00daltimos 7 dias</option>\n      <option value=\"last_14d\">\u00daltimos 14 dias</option>\n      <option value=\"this_month\">Este m\u00eas</option>\n      <option value=\"last_month\">M\u00eas passado</option>\n      <option value=\"this_quarter\">Este trimestre</option>\n      <option value=\"last_quarter\">Trimestre passado</option>\n      <option value=\"last_90d\">\u00daltimos 90 dias</option>\n      <option value=\"this_year\">Este ano</option>\n      <option value=\"custom\">Datas espec\u00edficas\u2026</option>\n    </select></div>\n  <div class=\"ctl range\" id=\"rangeBoxC\" hidden><label for=\"dtFromC\">De</label><input type=\"date\" id=\"dtFromC\"></div>\n  <div class=\"ctl range\" id=\"rangeBoxC2\" hidden><label for=\"dtToC\">At\u00e9</label><input type=\"date\" id=\"dtToC\"></div>\n  <div class=\"ctl\"><label>&nbsp;</label><button id=\"btnRefreshC\" type=\"button\">Atualizar agora</button></div>\n</div>\n<div class=\"status\"><span id=\"stLiveC\"><span class=\"dot\"></span>Aguardando\u2026</span><span id=\"stUpdC\"></span></div>\n<div id=\"crmBody\"></div>\n</div><!-- /viewCrm -->\n\n<footer>Fonte: Meta Ads Manager (Graph API), conta Affiliate Marketing. Leads = resultados do objetivo da campanha (formul\u00e1rio instant\u00e2neo). Dados do dia atual s\u00e3o parciais. A aba CRM \u00b7 GoHighLevel usa outra fonte de dados (LeadConnector).</footer>\n</div>";

export function mountDashboard(root){
  const I18N = makeI18n(detectLang());
  const T=I18N.T, P=I18N.P, trHtml=I18N.trHtml;
  root.innerHTML = trHtml(MARKUP + '<div id="ldOverlay" class="ld-overlay" hidden></div><aside id="ldDrawer" class="ld-drawer" hidden aria-label="Conferência de leads"><div class="ld-head"><div class="ld-eyebrow">Conferência de leads</div><h2 id="ldTitle"></h2><p id="ldSub" class="ld-sub"></p><button type="button" id="ldClose" class="ld-close" aria-label="Fechar">×</button></div><div class="ld-note" id="ldNote"></div><div class="ld-search"><input id="ldQ" type="search" placeholder="Buscar por nome ou ID do contato"></div><div id="ldList" class="ld-list"></div></aside>');

  'use strict';
  const SERVER = "META MCP";
  const TOOL = "ads_get_ad_entities";
  const ACCOUNT = "1323854968064258";
  const REQ = "comparar duas campanhas quaisquer ao mesmo tempo em uma página que atualiza automaticamente";
  const REFRESH_MS = 300000;      // 5 min
  const STALE_MS = 240000;

  const convId = (function(){
    try{
      let v = sessionStorage.getItem('metaCmpConv');
      if(!v || !/^[A-Za-z0-9]{20}$/.test(v)){
        const cs='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; v='';
        for(let i=0;i<20;i++) v+=cs[Math.floor(Math.random()*cs.length)];
        sessionStorage.setItem('metaCmpConv', v);
      }
      return v;
    }catch(e){ return 'Vx7Qp2LmR9tN4bK8wZ3s'; }
  })();

  // ---------- parsing ----------
  function num(s){
    if(s==null) return null;
    if(typeof s==='number') return s;
    s=String(s);
    const m=s.match(/-?\d[\d.,]*/); if(!m) return null;
    let t=m[0];
    const hasC=t.includes(','), hasD=t.includes('.');
    if(hasC&&hasD){
      if(t.lastIndexOf(',')>t.lastIndexOf('.')) t=t.replace(/\./g,'').replace(',','.');
      else t=t.replace(/,/g,'');
    }else if(hasC){
      const tail=t.split(',').pop();
      t = (tail.length===3 && t.split(',').length>1 && t.split(',')[0].length<=3 && !/^\d{1,3},\d{3}$/.test(t)) ? t.replace(/,/g,'') : t.replace(/,/g,'.');
      if(/^\d{1,3},\d{3}$/.test(m[0]) && !/[.]/.test(m[0]) && s.includes('%')===false && !/US\$|R\$|\$/.test(s)) t=m[0].replace(',','');
    }
    const n=parseFloat(t); return isNaN(n)?null:n;
  }
  function isLeadResult(x){ const r=x&&x.results; const ind=r&&r.indicator; if(!ind) return true; return /lead/i.test(String(ind)); }
  function resultLabel(x){ const r=x&&x.results; const ind=String((r&&r.indicator)||''); if(/leadgen/i.test(ind)) return null; if(/pixel_lead|lead/i.test(ind)) return 'leads do site'; if(/landing_page/i.test(ind)) return 'tráfego'; if(/reach/i.test(ind)) return 'alcance'; if(/link_click/i.test(ind)) return 'cliques'; if(/purchase/i.test(ind)) return 'compras'; if(/messag/i.test(ind)) return 'mensagens'; return ind.replace(/^actions:/,''); }
  function nextCursor(result){ let p=result&&result.payload; if(typeof p==='string'){ try{ p=JSON.parse(p);}catch(e){ return null; } } return (p&&p.pagination&&p.pagination.next_cursor)||(p&&p.next_cursor)||null; }
  function leads(x){ const r=x&&x.results; if(!r) return 0; if(Array.isArray(r.values)&&r.values.length){ const v=num(r.values[0].value); return v==null?0:v; } const v=num(r.value); return v==null?0:v; }
  function cpr(x){ return x&&x.cost_per_result? num(x.cost_per_result.value): null; }
  function parseRows(result){
    let p = result && result.payload;
    if(typeof p==='string'){ try{ p=JSON.parse(p);}catch(e){} }
    if(p && typeof p==='object' && 'ad_entities' in p){ p=p.ad_entities; if(typeof p==='string'){ try{ p=JSON.parse(p);}catch(e){ p=[]; } } }
    return Array.isArray(p)? p : [];
  }
  const fmtMoney=I18N.fmtMoney, fmtMoney0=I18N.fmtMoney0, fmtInt=I18N.fmtInt, fmtPct=I18N.fmtPct, fmtX=I18N.fmtX;
  const LOC=I18N.locale;
  const shortName=s=> String(s||'').replace(/^Teste\s*[—-]\s*/i,'').replace(/\s*-\s*Exclusao$/i,'');
  const fmtDate=I18N.fmtDate;
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  const PLACE={
    'facebook/feed':'Facebook Feed','facebook/facebook_reels':'Facebook Reels','facebook/facebook_stories':'Facebook Stories',
    'facebook/instream_video':'Facebook In-stream','facebook/facebook_profile_feed':'Facebook Feed do perfil','facebook/marketplace':'Facebook Marketplace',
    'facebook/search':'Facebook Pesquisa','facebook/facebook_notification':'Facebook Notificações','facebook/facebook_reels_overlay':'Facebook Reels (overlay)',
    'facebook/video_feeds':'Facebook Vídeo Feeds','facebook/right_hand_column':'Facebook Coluna direita','facebook/biz_disco_feed':'Facebook Business Explore',
    'instagram/feed':'Instagram Feed','instagram/instagram_reels':'Instagram Reels','instagram/instagram_stories':'Instagram Stories',
    'instagram/instagram_search':'Instagram Pesquisa','instagram/instagram_profile_feed':'Instagram Feed do perfil','instagram/instagram_explore':'Instagram Explorar',
    'instagram/instagram_explore_grid_home':'Instagram Explorar','audience_network/classic':'Audience Network','audience_network/rewarded_video':'Audience Network (vídeo)',
    'messenger/messenger_inbox':'Messenger','unknown/unknown':'Não identificado'
  };
  const placeName=(p,q)=> PLACE[(p||'')+'/'+(q||'')] || ((p||'')+' · '+(q||''));

  // ---------- state ----------
  const state={ crm:{key:null,data:null,err:null,loading:false}, mcp:null, mode:'cmp', campaigns:[], period:'maximum', sides:{A:null,B:null}, subs:{A:[],B:[],O:[],C:[],N:[]}, data:{A:{},B:{},O:{},C:{},N:{}}, err:{A:{},B:{},O:{},C:{},N:{}}, upd:{A:null,B:null,O:null,C:null,N:null}, oPeriod:{date_preset:'this_year'}, cPeriod:{date_preset:'last_30d'}, anCamp:null, anPeriod:'last_14d', anTarget:null };
  const $=id=>document.getElementById(id);
  const selA=$('selA'), selB=$('selB'), selP=$('selP'), btn=$('btnRefresh'), banner=$('banner'), stLive=$('stLive'), stUpd=$('stUpd');

  function setStatus(kind,text){ stLive.innerHTML='<span class="dot '+(kind||'')+'"></span>'+esc(T(text)); }
  function showBanner(kind,html){ banner.hidden=false; banner.className='banner '+(kind||''); banner.innerHTML=trHtml(html); }
  function hideBanner(){ banner.hidden=true; }
  function errText(e){
    const c=e&&e.code;
    switch(c){
      case 'needs_reauth': return P('O token da Meta expirou ou perdeu o acesso. Gere um novo e atualize META_ACCESS_TOKEN na Vercel. Mensagem da Meta: <b>{0}</b>',esc((e&&e.message)||T('sem detalhe')));
      case 'server_not_connected': return 'O servidor está sem META_ACCESS_TOKEN / META_AD_ACCOUNT_ID configurados.';
      case 'selection_required': return 'Configuração de conta ambígua no servidor.';
      case 'not_in_manifest': case 'not_granted': case 'consent_required': return 'Sua sessão expirou. <a href="/login">Entre novamente</a>.';
      case 'blocked_by_policy': case 'approval_required': return P('A Meta recusou a consulta por permissão. Mensagem dela: <b>{0}</b>',esc((e&&e.message)||T('sem detalhe')));
      case 'server_unavailable': case 'rate_limited': return 'O Gerenciador de Anúncios não respondeu a tempo. Vou tentar de novo em instantes.';
      case 'tool_error': return P('O Gerenciador devolveu um erro: {0}',esc((e&&e.message)||''));
      default: return P('Falha ao consultar o Gerenciador ({0}).',esc(c||'erro'));
    }
  }
  const AUTHZ=new Set(['needs_reauth','server_not_connected','blocked_by_policy','approval_required','not_in_manifest','not_granted','consent_required','selection_required']);

  // ---------- data access ----------
  function baseInput(extra){ return Object.assign({ ad_account_id:ACCOUNT, client_conversation_id:convId, advertiser_request:REQ }, extra); }

  const refreshers=new Set();
  function refreshAll(){ refreshers.forEach(fn=>{ try{fn();}catch(e){} }); }
  async function apiCall(input){
    const res=await fetch('/api/meta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input})});
    let body=null; try{ body=await res.json(); }catch(e){ body=null; }
    if(!res.ok || !body || body.error){ throw (body&&body.error)||{code:'tool_error',message:'Falha ao consultar a Graph API.'}; }
    return body;
  }
  function watch(input, onData, onErr){
    let alive=true, timer=null, running=false;
    async function tick(){
      if(!alive || running) return; running=true;
      try{ const r=await apiCall(input); if(alive) onData(parseRows(r), (r.cache&&r.cache.storedAt)||Date.now()); }
      catch(e){ if(alive) onErr(e); }
      running=false;
      if(alive){ if(timer) clearTimeout(timer); timer=setTimeout(tick, REFRESH_MS); }
    }
    const force=()=>{ if(alive){ if(timer) clearTimeout(timer); tick(); } };
    refreshers.add(force);
    tick();
    return ()=>{ alive=false; refreshers.delete(force); if(timer) clearTimeout(timer); };
  }

  const VIEWS=['totals','daily','adsets','ads','places','demo','device','targ'];
  function inputsFor(campId, period){
    const dp={date_preset:period};
    return {
      totals: baseInput(Object.assign({level:'campaign',object_ids:[campId],fields:['id','name','effective_status','daily_budget','amount_spent','impressions','reach','frequency','clicks','ctr','cpm','results','cost_per_result']},dp)),
      daily:  baseInput(Object.assign({level:'campaign',object_ids:[campId],time_increment:'1',fields:['amount_spent','impressions','clicks','results','cost_per_result']},dp)),
      adsets: baseInput(Object.assign({level:'adset',filtering:[{field:'campaign.id',operator:'IN',value:[campId]}],breakdowns:['region'],fields:['id','name','effective_status','amount_spent','impressions','clicks','results','cost_per_result']},dp)),
      ads:    baseInput(Object.assign({level:'ad',filtering:[{field:'campaign.id',operator:'IN',value:[campId]}],fields:['id','name','adset_name','effective_status','amount_spent','impressions','clicks','results','cost_per_result']},dp)),
      places: baseInput(Object.assign({level:'campaign',object_ids:[campId],breakdowns:['publisher_platform','platform_position'],fields:['amount_spent','impressions','clicks','results','cost_per_result']},dp)),
      demo:   baseInput(Object.assign({level:'campaign',object_ids:[campId],breakdowns:['age','gender'],fields:['amount_spent','impressions','clicks','results','cost_per_result']},dp)),
      device: baseInput(Object.assign({level:'campaign',object_ids:[campId],breakdowns:['device_platform'],fields:['amount_spent','impressions','clicks','results','cost_per_result']},dp)),
      targ:   baseInput(Object.assign({level:'adset',filtering:[{field:'campaign.id',operator:'IN',value:[campId]}],fields:['id','name','effective_status','targeting','optimization_goal']},dp))
    };
  }

  function subscribe(side){
    state.subs[side].forEach(u=>{ try{u();}catch(e){} }); state.subs[side]=[];
    state.data[side]={}; state.err[side]={}; state.upd[side]=null;
    const camp=state.sides[side]; render(side);
    if(!camp || !state.mcp || state.mode!=='cmp') return;
    loadCrm();
    const ins=inputsFor(camp.id, state.period);
    VIEWS.forEach(v=>{
      const u=watch(ins[v], (rows,at)=>{ state.data[side][v]=rows; delete state.err[side][v]; state.upd[side]=Math.max(state.upd[side]||0,at); render(side); renderCompare(); updStatus(); },
        e=>{ state.err[side][v]=e; if(AUTHZ.has(e&&e.code)) delete state.data[side][v]; render(side); renderCompare(); updStatus(); });
      state.subs[side].push(u);
    });
  }

  function updStatus(){
    const errs=[].concat(Object.values(state.err.A),Object.values(state.err.B));
    const total=VIEWS.length*2;
    if(errs.length===total && errs.length){ const c=errs[0].code; if(errs.every(e=>e.code===c)){ showBanner(AUTHZ.has(c)?'bad':'warn', errText(errs[0])); setStatus('err','Sem conexão com o Gerenciador'); return; } }
    hideBanner();
    const at=Math.max(state.upd.A||0,state.upd.B||0);
    setStatus('live','Ao vivo · atualização automática a cada 5 min');
    stUpd.textContent = at? P('Última atualização {0}', I18N.fmtTime(at)) : '';
  }

  // ---------- derived ----------
  function totals(side){
    const t=(state.data[side].totals||[])[0]; if(!t) return null;
    return { spend:num(t.amount_spent), imp:num(t.impressions), reach:num(t.reach), freq:num(t.frequency), clicks:num(t.clicks), ctr:num(t.ctr), cpm:num(t.cpm), leads:leads(t), cpl:cpr(t), status:t.effective_status, budget:t.daily_budget };
  }
  function dailySeries(side){
    let rows=(state.data[side].daily||[]).map(r=>({d:r.date_start, spend:num(r.amount_spent)||0, leads:leads(r), imp:num(r.impressions)||0, clicks:num(r.clicks)||0})).filter(r=>r.d);
    rows.sort((a,b)=>a.d<b.d?-1:1);
    rows=rows.filter(r=>r.spend>0||r.leads>0);
    let unit='dia';
    if(rows.length>35){ // weekly buckets
      const w=[]; let cur=null;
      rows.forEach(r=>{ if(!cur||cur.n>=7){ cur={d:r.d,spend:0,leads:0,imp:0,clicks:0,n:0}; w.push(cur);} cur.spend+=r.spend; cur.leads+=r.leads; cur.imp+=r.imp; cur.clicks+=r.clicks; cur.n++; });
      rows=w; unit='semana';
    }
    return {rows, unit};
  }
  const pctSign=p=> (p>0?'+':'')+p.toLocaleString(LOC,{maximumFractionDigits:0})+'%';
  function dstat(l,v,d,cls){ return '<div class="dst'+(cls?' '+cls:'')+'"><span class="l">'+esc(l)+'</span><span class="v">'+v+'</span><span class="d">'+esc(d||'')+'</span></div>'; }
  function dayStats(ds){
    const rows=ds.rows||[];
    const spend=rows.reduce((s,r)=>s+r.spend,0), lds=rows.reduce((s,r)=>s+r.leads,0);
    const avg=lds?spend/lds:null;
    const wc=rows.filter(r=>r.leads>0).map(r=>({d:r.d,leads:r.leads,spend:r.spend,c:r.spend/r.leads}));
    const best=wc.length?wc.reduce((a,b)=>b.c<a.c?b:a):null;
    const worst=wc.length?wc.reduce((a,b)=>b.c>a.c?b:a):null;
    let trend=null;
    if(wc.length>=4){ const k=Math.min(3,Math.floor(wc.length/2));
      const cl=x=>{ const sp=x.reduce((t,r)=>t+r.spend,0), l=x.reduce((t,r)=>t+r.leads,0); return l?sp/l:null; };
      const a=cl(wc.slice(-2*k,-k)), b=cl(wc.slice(-k));
      if(a&&b) trend={k,a,b,pct:(b-a)/a*100};
    }
    return {spend,leads:lds,avg,best,worst,trend};
  }
  function adsetTree(side){
    const rows=state.data[side].adsets||[]; const ads=state.data[side].ads||[];
    const sets={}; const states={};
    rows.forEach(r=>{ const id=r.id||r.adset_id, nm=r.name||r.adset_name||id; const k=id||nm; const s=sets[k]||(sets[k]={id:id,name:nm,status:r.effective_status,spend:0,leads:0}); s.spend+=num(r.amount_spent)||0; s.leads+=leads(r);
      if(r.region){ const st=states[r.region]||(states[r.region]={name:r.region,spend:0,leads:0,imp:0,clicks:0}); st.spend+=num(r.amount_spent)||0; st.leads+=leads(r); st.imp+=num(r.impressions)||0; st.clicks+=num(r.clicks)||0; } });
    const setList=Object.values(sets).sort((a,b)=>b.leads-a.leads||b.spend-a.spend);
    const byId={}; setList.forEach(s=>{ if(s.id) byId[s.id]=s.name; });
    const adsBySet={}; ads.forEach(a=>{ let k=a.adset_name||(a.adset&&a.adset.name)||byId[a.adset_id]||''; if(k&&!setList.some(s=>s.name===k)) k=''; (adsBySet[k]=adsBySet[k]||[]).push({name:a.name||a.ad_name||a.id,status:a.effective_status,spend:num(a.amount_spent)||0,leads:leads(a),cpl:cpr(a)}); });
    Object.values(adsBySet).forEach(l=>l.sort((a,b)=>b.leads-a.leads||b.spend-a.spend));
    return { sets:setList, adsBySet, states:Object.values(states).sort((a,b)=>b.leads-a.leads||b.spend-a.spend) };
  }
  const arr=x=> Array.isArray(x)? x : (x&&typeof x==='object'? Object.values(x) : []);
  const AGES=['18-24','25-34','35-44','45-54','55-64','65+'];
  const GENDER={female:'Mulheres',male:'Homens',unknown:'Não informado'};
  const LOCALE={6:'Inglês (EUA)',24:'Inglês (Reino Unido)',23:'Espanhol',7:'Espanhol (Espanha)',16:'Português (Brasil)',31:'Português (Portugal)',9:'Francês',5:'Alemão',10:'Italiano'};
  const DEVICE={mobile_app:'Celular (app)',mobile_web:'Celular (navegador)',desktop:'Computador',mobile:'Celular'};
  function audience(side){
    const rows=state.data[side].demo||[];
    const ages={}, genders={};
    rows.forEach(r=>{ const a=r.age||'?', g=r.gender||'unknown'; const sp=num(r.amount_spent)||0, l=leads(r), im=num(r.impressions)||0, cl=num(r.clicks)||0;
      const A=ages[a]||(ages[a]={age:a,spend:0,leads:0,imp:0,clicks:0,g:{}}); A.spend+=sp; A.leads+=l; A.imp+=im; A.clicks+=cl;
      const AG=A.g[g]||(A.g[g]={spend:0,leads:0}); AG.spend+=sp; AG.leads+=l;
      const G=genders[g]||(genders[g]={g:g,spend:0,leads:0,imp:0,clicks:0}); G.spend+=sp; G.leads+=l; G.imp+=im; G.clicks+=cl; });
    const ageList=Object.values(ages).filter(a=>a.spend>0.5||a.leads>0).sort((a,b)=>AGES.indexOf(a.age)-AGES.indexOf(b.age));
    const genderList=Object.values(genders).filter(g=>g.spend>0.5||g.leads>0).sort((a,b)=>b.leads-a.leads||b.spend-a.spend);
    const devs=(state.data[side].device||[]).map(r=>({name:DEVICE[r.device_platform]||r.device_platform||'?',spend:num(r.amount_spent)||0,leads:leads(r),cpl:cpr(r)})).filter(d=>d.spend>0.5||d.leads>0).sort((a,b)=>b.spend-a.spend);
    return {ages:ageList, genders:genderList, devs};
  }
  function describeTargeting(t){
    if(!t||typeof t!=='object') return [];
    const rows=[]; const add=(k,v,cls)=>{ if(v) rows.push({k,v,cls:cls||''}); };
    const ageStr=(t.age_min||t.age_max)?P('{0} anos',(t.age_min||18)+' a '+(t.age_max||65)+(t.age_max>=65?'+':'')):'todas as idades';
    const gs=arr(t.genders).map(Number); const genStr=gs.length===1?(gs[0]===1?'só homens':'só mulheres'):'homens e mulheres';
    add('Idade e gênero', ageStr+' · '+genStr);
    const geo=t.geo_locations||{}; const places=[].concat(arr(geo.regions).map(r=>r.name),arr(geo.cities).map(c=>c.name+(c.radius?' +'+c.radius+(c.distance_unit==='kilometer'?' km':' mi'):'')),arr(geo.countries),arr(geo.zips).map(z=>z.key||z.name)).filter(Boolean);
    const ex=t.excluded_geo_locations; const exp=ex?[].concat(arr(ex.regions).map(r=>r.name),arr(ex.cities).map(c=>c.name)).filter(Boolean):[];
    add('Locais', (places.length?places.join(', '):'—')+(exp.length?' · exclui '+exp.join(', '):''));
    const loc=arr(t.locales).map(l=>LOCALE[l]||('idioma #'+l)); add('Idioma', loc.length?loc.join(', '):'todos');
    const ta=t.targeting_automation||{}; let pub;
    if(Number(ta.advantage_audience)===1){ const st=ta.individual_setting||{}; const parts=[]; if(Number(st.age)===1) parts.push('idade'); if(Number(st.gender)===1) parts.push('gênero'); if(Number(st.geo)===1) parts.push('localização'); pub='Advantage+ (a Meta pode expandir '+(parts.length?parts.join(', '):'o público')+')'; }
    else if(t.targeting_optimization==='expansion_all') pub='expansão de público ativa'; else pub='público fechado (sem expansão)';
    add('Público', pub, 'hi');
    const specs=arr(t.flexible_spec); const ints=[]; specs.forEach(sp=>{ ['interests','behaviors','demographics','life_events','income','education_statuses','family_statuses','work_employers','work_positions'].forEach(k=>arr(sp[k]).forEach(i=>ints.push(i.name||i))); });
    ['interests','behaviors'].forEach(k=>arr(t[k]).forEach(i=>ints.push(i.name||i)));
    const uniq=[...new Set(ints)]; add('Interesses', uniq.length?uniq.join(', '):'nenhum (público aberto)', uniq.length?'warn':'');
    const ca=arr(t.custom_audiences).map(a=>a.name).filter(Boolean); if(ca.length) add('Inclui lista', ca.join(', '));
    const eca=arr(t.excluded_custom_audiences).map(a=>a.name).filter(Boolean); add('Exclui lista', eca.length?eca.join(', '):'nenhuma');
    const wc=arr(t.wireless_carrier); const ud=arr(t.user_device); const dp=arr(t.device_platforms);
    const dev=[]; if(dp.length&&dp.length<2) dev.push(dp[0]==='mobile'?'só celular':'só computador'); if(ud.length) dev.push(ud.join(', ')); if(wc.length) dev.push('só '+wc.join('/'));
    add('Aparelho e conexão', dev.length?dev.join(' · '):'todos');
    const pubp=arr(t.publisher_platforms); add('Posicionamentos', pubp.length?('manual: '+pubp.join(', ')):'automáticos (Advantage+)', pubp.length?'warn':'');
    return rows;
  }
  function targeting(side){
    return (state.data[side].targ||[]).map(r=>({name:r.name||r.id,status:r.effective_status,goal:r.optimization_goal,desc:describeTargeting(r.targeting)})).sort((a,b)=>(b.status==='ACTIVE')-(a.status==='ACTIVE'));
  }
  function placements(side){
    return (state.data[side].places||[]).map(r=>({name:placeName(r.publisher_platform,r.platform_position),spend:num(r.amount_spent)||0,leads:leads(r),cpl:cpr(r)})).filter(p=>p.spend>0.5||p.leads>0).sort((a,b)=>b.leads-a.leads||b.spend-a.spend);
  }

  // ---------- CRM (GoHighLevel) ----------
  async function ghlCall(period, view){
    const res=await fetch('/api/ghl',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({period, view})});
    let body=null; try{ body=await res.json(); }catch(e){ body=null; }
    if(!body) throw {code:'ghl_error',message:'Sem resposta do servidor.'};
    if(body.error) throw body.error;
    return body.payload;
  }
  function crmPeriod(){ return state.mode==='crm' ? state.cPeriod : {date_preset: state.period}; }
  function loadCrm(){
    const p=crmPeriod(); const key=JSON.stringify(p);
    if(state.crm.key===key && (state.crm.data||state.crm.err||state.crm.loading)) return;
    state.crm={key, data:null, err:null, loading:true};
    ghlCall(p).then(d=>{ if(state.crm.key!==key) return; state.crm.data=d; state.crm.loading=false; renderCrm(); })
      .catch(e=>{ if(state.crm.key!==key) return; state.crm.err=e; state.crm.loading=false; renderCrm(); });
  }
  function renderCrm(){ if(state.mode==='crm') renderCrmView(); else if(state.mode==='cmp'){ render('A'); render('B'); } }
  function crmErrText(e){
    const c=e&&e.code;
    if(c==='ghl_not_configured') return 'Para ver o funil e a receita, configure GHL_API_TOKEN e GHL_LOCATION_ID no servidor.';
    if(c==='ghl_unauthorized') return 'O token do GoHighLevel expirou ou não tem permissão de leitura de contatos e oportunidades.';
    if(c==='ghl_rate_limited') return 'O GoHighLevel limitou as consultas por agora. Tente daqui a pouco.';
    if(c==='ghl_unavailable') return 'Não foi possível falar com o GoHighLevel.';
    return e&&e.message? P('Falha ao consultar o GoHighLevel: {0}',esc(e.message)) : P('Falha ao consultar o GoHighLevel.');
  }
  function crmForCampaign(campId){
    const d=state.crm.data; if(!d||!campId) return null;
    return (d.campaigns||[]).find(c=>String(c.campaignId)===String(campId))||null;
  }
  function crmPanel(side){
    const camp=state.sides[side]; const t=totals(side);
    let h='<div class="panel"><h3>CRM · GoHighLevel <small>o que aconteceu com esses leads</small></h3>';
    if(state.crm.err){ h+='<p class="perr">'+crmErrText(state.crm.err)+'</p></div>'; return h; }
    if(!state.crm.data){ h+='<p class="empty">Carregando dados do CRM…</p></div>'; return h; }
    const c=crmForCampaign(camp&&camp.id);
    if(!c){ h+='<p class="empty">Nenhum contato do CRM ficou associado a esta campanha no período.</p>'+
      (state.crm.data.totals&&state.crm.data.totals.unmatched?'<p class="empty" style="margin-top:6px">'+P('{0} contatos do período estão sem atribuição de campanha.',fmtInt(state.crm.data.totals.unmatched))+'</p>':'')+'</div>'; return h; }
    const spend=t?t.spend:null;
    const perOpp=(spend!=null&&c.withOpportunity)?spend/c.withOpportunity:null;
    const perWon=(spend!=null&&c.won)?spend/c.won:null;
    h+='<div class="crmk">'+
      crmKpi('No CRM', '<span'+ldAttr({kind:'all',camp:c.campaignId,campName:c.campaignId?undefined:c.campaignName})+'>'+fmtInt(c.contacts)+'</span>', c.discarded?P('{0} deletados ({1}%)',fmtInt(c.discarded),Math.round(c.discarded/c.contacts*100)):T('contatos criados'))+
      crmKpi('Viraram oportunidade', '<span'+ldAttr({kind:'opp',camp:c.campaignId,campName:c.campaignId?undefined:c.campaignName})+'>'+fmtInt(c.withOpportunity)+'</span>', c.contacts?P('{0}% dos contatos',Math.round(c.withOpportunity/c.contacts*100)):'')+
      crmKpi('Fechados', '<span'+ldAttr({kind:'won',camp:c.campaignId,campName:c.campaignId?undefined:c.campaignName})+'>'+fmtInt(c.won)+'</span>', c.withOpportunity?P('{0}% das oportunidades',Math.round(c.won/c.withOpportunity*100)):'')+
      crmKpi('Receita', fmtMoney0(c.wonValue), c.won?P('{0} por cliente',fmtMoney(c.wonValue/c.won)):'')+
      '</div>';
    const rows=[['Custo por oportunidade', perOpp==null?'—':fmtMoney(perOpp)],['Custo por cliente fechado', perWon==null?'—':fmtMoney(perWon)],
      ['Retorno sobre o gasto', (spend&&c.wonValue)?fmtX(c.wonValue/spend)+'×':'—']];
    h+='<div class="tblwrap"><table class="t"><tbody>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td class="n">'+r[1]+'</td></tr>').join('')+'</tbody></table></div>';
    const order=(state.crm.data.stageOrder||[]).filter(n=>c.stages[n]);
    const extra=Object.keys(c.stages).filter(n=>order.indexOf(n)<0);
    const stages=order.concat(extra);
    if(stages.length){
      const maxS=Math.max(1,...stages.map(n=>c.stages[n]));
      h+='<h3 style="margin-top:14px">Funil <small>oportunidades por etapa</small></h3>';
      const maxS2=Math.max(maxS,c.discarded||0);
      h+='<div class="tblwrap"><table class="t"><tbody>'+stages.map(n=>'<tr'+ldAttr({kind:'stage',stage:n,camp:c.campaignId,campName:c.campaignId?undefined:c.campaignName})+'><td>'+esc(n)+'</td><td><div class="track"><div class="fill" style="width:'+(c.stages[n]/maxS2*100)+'%"></div></div></td><td class="n">'+fmtInt(c.stages[n])+'</td></tr>').join('')+
        (c.discarded?'<tr class="off"'+ldAttr({kind:'discarded',camp:c.campaignId,campName:c.campaignId?undefined:c.campaignName})+'><td>Deletados <i class="sub">'+esc(discardBreakdown(c.discardedBy))+'</i></td><td><div class="track"><div class="fill" style="width:'+(c.discarded/maxS2*100)+'%;background:var(--ink-3)"></div></div></td><td class="n">'+fmtInt(c.discarded)+'</td></tr>':'')+
        '</tbody></table></div>';
    } else if(c.discarded){
      h+='<h3 style="margin-top:14px">Funil</h3><div class="tblwrap"><table class="t"><tbody><tr class="off"'+ldAttr({kind:'discarded',camp:c.campaignId,campName:c.campaignId?undefined:c.campaignName})+'><td>Deletados <i class="sub">'+esc(discardBreakdown(c.discardedBy))+'</i></td><td></td><td class="n">'+fmtInt(c.discarded)+'</td></tr></tbody></table></div>';
    }
    const ags=Object.entries(c.agents||{}).map(([k,v])=>Object.assign({agentId:k},v)).sort((a,b)=>b.contacts-a.contacts);
    if(ags.length){
      const maxA=Math.max(1,...ags.map(a=>a.contacts));
      h+='<h3 style="margin-top:14px">Atendentes <small>quem recebeu os leads desta campanha</small></h3>';
      h+='<div class="tblwrap"><table class="t"><thead><tr><th>Atendente</th><th></th><th>Leads</th><th>Oport.</th><th>Fechados</th><th>Deletados</th></tr></thead><tbody>'+ags.map(a=>'<tr'+ldAttr({kind:'all',camp:c.campaignId,campName:c.campaignId?undefined:c.campaignName,agent:a.agentId,agentLabel:a.name})+'><td>'+esc(a.name)+'</td><td><div class="track"><div class="fill" style="width:'+(a.contacts/maxA*100)+'%"></div></div></td><td class="n">'+fmtInt(a.contacts)+'</td><td class="n">'+fmtInt(a.withOpportunity)+'</td><td class="n">'+fmtInt(a.won)+(a.wonValue?' <i class="sub">'+esc(fmtMoney0(a.wonValue))+'</i>':'')+'</td><td class="n">'+fmtInt(a.discarded||0)+'</td></tr>').join('')+'</tbody></table></div>';
    }
    if(c.lost||c.abandoned) h+='<p class="empty" style="margin-top:8px">'+P('{0} perdidas · {1} abandonadas · {2} em aberto ({3} em jogo).',fmtInt(c.lost),fmtInt(c.abandoned),fmtInt(c.open),fmtMoney0(c.openValue))+'</p>';
    h+='</div>';
    return h;
  }
  function discardBreakdown(by){ const e=Object.entries(by||{}).sort((a,b)=>b[1]-a[1]); return e.length?e.map(x=>x[0]+' '+x[1]).join(' · '):''; }
  function crmKpi(l,v,d){ return '<div class="kpi"><span class="l">'+l+'</span><span class="v sm">'+v+'</span>'+(d?'<span class="d">'+esc(d)+'</span>':'')+'</div>'; }

  // ---------- gaveta de conferência de leads ----------
  const ld={open:false, items:[], q:'', title:'', sub:'', note:''};
  function ldAttr(spec){ return ' data-ld="'+esc(JSON.stringify(spec))+'" class="ldk" role="button" tabindex="0" title="Ver os leads"'; }
  function leadMatches(l, spec){
    if(spec.camp && String(l.campaignId||'')!==String(spec.camp)) return false;
    if(spec.campName && (l.campaignName||'')!==spec.campName) return false;
    if(spec.agent!==undefined && spec.agent!==null && String(l.agentId||'')!==String(spec.agent)) return false;
    switch(spec.kind){
      case 'all': return true;
      case 'discarded': return l.status==='discarded';
      case 'active': return l.status!=='discarded';
      case 'opp': return !!l.hasOpp;
      case 'won': return !!l.won;
      case 'lost': return !!l.lost && !l.won;
      case 'open': return !!l.hasOpp && !l.won && !l.lost && l.status!=='discarded';
      case 'noopp': return !l.hasOpp && l.status!=='discarded';
      case 'stage': return (l.opps||[]).some(o=>o.stage===spec.stage);
      case 'unmatched': return !l.campaignId && !l.campaignName;
      default: return true;
    }
  }
  function kindLabel(spec){
    switch(spec.kind){
      case 'discarded': return T('Deletados'); case 'opp': return T('Viraram oportunidade'); case 'won': return T('Fechados'); case 'lost': return T('Perdidos');
      case 'open': return T('Em aberto'); case 'noopp': return T('Sem oportunidade'); case 'stage': return T('Etapa:')+' '+spec.stage; case 'unmatched': return T('Sem atribuição'); case 'active': return T('Leads ativos'); default: return T('Leads');
    }
  }
  function openLeads(spec){
    const d=state.crm.data; if(!d) return;
    const all=d.leads||[]; const items=all.filter(l=>leadMatches(l,spec));
    const campName=spec.campLabel||(spec.camp?(state.campaigns.find(c=>c.id===String(spec.camp))||{}).name:'')||spec.campName||'';
    const agentName=spec.agentLabel||'';
    ld.items=items; ld.q=''; ld.open=true;
    ld.title=kindLabel(spec)+(campName?' · '+shortName(campName):'')+(agentName?' · '+agentName:'');
    const r=d.range||{}; ld.sub=fmtInt(items.length)+' '+T(items.length===1?'contato':'contatos')+(r.since?' · '+fmtDate(String(r.since).slice(0,10))+' '+T('até')+' '+fmtDate(String(r.until).slice(0,10)):'')+(all.length>=1000?P(' · lista limitada a 1.000'):'');
    ld.note = spec.kind==='discarded'
      ? P('Estes contatos estavam no CRM na última carga com uma tag de descarte{0}. Isso não comprova exclusão física do contato — o motivo, o autor e a hora da tag não vêm nesta carga; consulte o histórico no GHL.',(d.discardTags||[]).length?' ('+esc(d.discardTags.join(', '))+')':'')
      : spec.kind==='noopp' ? 'Contatos que entraram no período e ainda não têm oportunidade em nenhum pipeline.'
      : T('Contatos do período conforme a última carga do CRM (até 10 minutos de atraso). Clique em "Abrir no GHL" para ver o cadastro completo.');
    renderDrawer();
  }
  function renderDrawer(){
    const dr=$('ldDrawer'), ov=$('ldOverlay'); if(!dr) return;
    dr.hidden=!ld.open; ov.hidden=!ld.open; document.body.classList.toggle('ld-lock', ld.open);
    if(!ld.open) return;
    $('ldTitle').textContent=ld.title; $('ldSub').textContent=ld.sub; $('ldNote').innerHTML=trHtml(ld.note);
    const q=ld.q.trim().toLowerCase();
    const rows=q? ld.items.filter(l=>String(l.name).toLowerCase().includes(q)||String(l.id).toLowerCase().includes(q)) : ld.items;
    const camp=l=> l.campaignId? shortName((state.campaigns.find(c=>c.id===String(l.campaignId))||{}).name||l.campaignName||('Campanha '+l.campaignId)) : (l.campaignName||'Sem atribuição');
    $('ldList').innerHTML = trHtml(rows.length? rows.slice(0,300).map(l=>{
      let st='';
      if(l.status==='discarded') st='<div class="ld-st bad">'+P('× Tag de descarte: <b>{0}</b>',esc(l.discardTag||''))+(l.hasOpp?' · '+T('tinha oportunidade'):' · '+T('sem oportunidade em qualquer pipeline'))+'</div>';
      else if(l.won) st='<div class="ld-st good">✓ Fechado'+(l.value?' · '+esc(fmtMoney0(l.value)):'')+'</div>';
      else if(l.lost) st='<div class="ld-st off">Perdido</div>';
      else if(l.hasOpp) st='<div class="ld-st">'+T('Em')+' '+(l.opps||[]).map(o=>esc(o.stage)+(o.pipeline?' ('+esc(o.pipeline)+')':'')).join(', ')+'</div>';
      else st='<div class="ld-st warn">× Sem oportunidade em qualquer pipeline</div>';
      const tags=(l.tags||[]).length?'<div class="ld-tags">'+(l.tags||[]).map(t=>'<span class="chip">'+esc(t)+'</span>').join('')+'</div>':'';
      return '<div class="ld-item"><div class="ld-row"><div class="ld-name">'+esc(l.name)+'</div><a class="ld-link" href="'+esc(l.url)+'" target="_blank" rel="noopener">Abrir no GHL ↗</a></div>'+
        '<div class="ld-meta">'+esc(l.dateAdded?fmtDate(String(l.dateAdded).slice(0,10))+'/'+String(l.dateAdded).slice(0,4):'')+' · '+esc(camp(l))+' · '+esc(l.agent||'Sem atendente')+(l.phone?' · '+esc(l.phone):'')+'</div>'+
        '<div class="ld-id">'+esc(l.id)+'</div>'+st+tags+'</div>'; }).join('')+(rows.length>300?'<p class="empty">'+P('Mostrando 300 de {0}. Use a busca para achar um contato específico.',fmtInt(rows.length))+'</p>':'')
      : '<p class="empty">'+T('Nenhum contato')+(q?' '+T('com esse nome ou ID'):'')+'.</p>');
  }
  function closeDrawer(){ ld.open=false; renderDrawer(); }
  document.addEventListener('click',e=>{
    const t=e.target.closest('[data-ld]'); if(t){ try{ openLeads(JSON.parse(t.getAttribute('data-ld'))); }catch(x){} return; }
    if(e.target.id==='ldClose'||e.target.id==='ldOverlay') closeDrawer();
  });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&ld.open) closeDrawer(); if(e.key==='Enter'&&e.target&&e.target.getAttribute&&e.target.getAttribute('data-ld')){ e.target.click(); } });
  document.addEventListener('input',e=>{ if(e.target.id==='ldQ'){ ld.q=e.target.value; const pos=e.target.selectionStart; renderDrawer(); const el=$('ldQ'); if(el){ el.value=ld.q; el.focus(); try{el.setSelectionRange(pos,pos);}catch(x){} } } });

  // ---------- render ----------
  function statusTag(s){ if(!s) return ''; if(s==='ACTIVE') return '<span class="tag good">ativa</span>'; if(/PAUSED/.test(s)) return '<span class="tag off">pausada</span>'; return '<span class="tag warn">'+esc(String(s).toLowerCase().replace(/_/g,' '))+'</span>'; }
  function panelErr(side,view,title){ const e=state.err[side][view]; if(!e) return ''; return '<p class="perr">'+errText(e)+'</p>'; }

  const CELL_ORDER=['head','kpis','daily','sets','states','demo','targ','places','crm'];
  function render(side){
    const col=$('col'+side); const camp=state.sides[side];
    if(!camp){ col.innerHTML=trHtml('<div class="panel"><p class="empty">Selecione uma campanha.</p></div>'); return; }
    const t=totals(side), ds=dailySeries(side), tree=adsetTree(side), pl=placements(side);
    const other=side==='A'?'B':'A'; const dsO=dailySeries(other);
    const cplMax=Math.max(1, ...ds.rows.map(r=>r.leads?r.spend/r.leads:0), ...dsO.rows.map(r=>r.leads?r.spend/r.leads:0));
    // Cada bloco vira uma célula com linha fixa na grade, para que o mesmo
    // painel de A e de B fique sempre na mesma faixa horizontal.
    const blocks=[]; let curKey='head';
    const cut=k=>{ blocks.push({key:curKey,html:h}); h=''; curKey=k; };
    let h='';
    h+='<div class="colhead"><span class="nm" title="'+esc(camp.name)+'">'+esc(shortName(camp.name))+'</span>'+statusTag(t?t.status:camp.status)+'</div>';
    cut('kpis');
    // KPIs
    h+='<div class="kpis">'+
      kpi('Gasto', t?fmtMoney0(t.spend):'…')+kpi('Leads', t?fmtInt(t.leads):'…')+kpi('Custo/lead', t?fmtMoney(t.cpl):'…')+
      kpi('CTR', t?fmtPct(t.ctr):'…','sm')+kpi('CPM', t?fmtMoney(t.cpm):'…','sm')+kpi('Frequência', t?fmtX(t.freq):'…','sm')+'</div>';
    if(state.err[side].totals) h+='<div class="panel err">'+panelErr(side,'totals')+'</div>';
    cut('daily');
    // daily
    const dq=dayStats(ds);
    h+='<div class="panel day'+(state.err[side].daily?' err':'')+'"><h3>'+P('Custo por lead por {0}',T(ds.unit))+' <small>'+(t&&t.budget?P('orçamento {0}/dia',esc(num(t.budget)!=null?fmtMoney0(num(t.budget)):String(t.budget))):'')+'</small></h3>';
    if(state.err[side].daily) h+=panelErr(side,'daily');
    else if(!ds.rows.length) h+='<p class="empty">'+(state.data[side].daily?'Sem entrega no período.':'Carregando…')+'</p>';
    else{
      const n=ds.rows.length; const dense=n>16; const lab=i=>!dense;
      h+='<div class="dsum">'+
        dstat('Média do período', dq.avg!=null?fmtMoney(dq.avg):'—', P('{0} · {1} leads',fmtMoney0(dq.spend),fmtInt(dq.leads)))+
        dstat(P('Melhor {0}',T(ds.unit)), dq.best?fmtMoney(dq.best.c):'—', dq.best?P('{0} · {1} leads',fmtDate(dq.best.d),fmtInt(dq.best.leads)):'', 'good')+
        dstat(P('Pior {0}',T(ds.unit)), dq.worst?fmtMoney(dq.worst.c):'—', dq.worst?P('{0} · {1} leads',fmtDate(dq.worst.d),fmtInt(dq.worst.leads)):'', 'bad')+
        dstat('Tendência', dq.trend?pctSign(dq.trend.pct):'—', dq.trend?P('últimos {0} vs {0} anteriores',dq.trend.k):T('período curto demais'), dq.trend?(dq.trend.pct>=5?'bad':dq.trend.pct<=-5?'good':''):'')+
        '</div>';
      h+='<div class="chart2" style="--n:'+n+'">';
      if(dq.avg!=null&&cplMax) h+='<div class="avgline" style="bottom:'+Math.min(96,dq.avg/cplMax*100)+'%"><span>'+P('média {0}',esc(fmtMoney(dq.avg)))+'</span></div>';
      h+=ds.rows.map((r,i)=>{ const c=r.leads?r.spend/r.leads:null; const hgt=c?Math.max(3,Math.round(c/cplMax*100)):3;
        const cls=c==null?' nolead':(dq.avg&&c<=dq.avg*0.9?' good':(dq.avg&&c>=dq.avg*1.1?' bad':''));
        return '<div class="bar'+cls+'" title="'+esc(fmtDate(r.d))+' · '+esc(fmtMoney(r.spend))+' · '+P('{0} leads',r.leads)+(c?' · '+esc(fmtMoney(c))+'/lead':' · '+T('sem lead'))+'"><span class="v">'+(c&&lab(i)?fmtX(c):'')+'</span><div class="f" style="height:'+hgt+'%"></div></div>'; }).join('')+'</div>';
      if(dense) h+='<p class="empty xcap">'+P('{0} {1}, de {2} a {3}. Passe o mouse em cada barra, ou use a tabela abaixo.',n,T(ds.unit+'s'),esc(fmtDate(ds.rows[0].d)),esc(fmtDate(ds.rows[n-1].d)))+'</p>';
      else h+='<div class="xl" style="--n:'+n+'">'+ds.rows.map((r,i)=>'<div><b>'+esc(fmtDate(r.d))+'</b>'+fmtInt(r.leads)+'</div>').join('')+'</div>';
      const tr=ds.rows.slice().reverse();
      h+='<div class="tblwrap dtbl"><table class="t"><thead><tr><th>'+(ds.unit==='dia'?'Dia':'Semana')+'</th><th>Gasto</th><th>Leads</th><th>Custo/lead</th><th>vs média</th></tr></thead><tbody>'+
        tr.map((r,i)=>{ const c=r.leads?r.spend/r.leads:null; const pc=(c!=null&&dq.avg)?(c-dq.avg)/dq.avg*100:null;
          return '<tr'+(i===0?' class="today"':'')+'><td>'+esc(fmtDate(r.d))+(i===0&&ds.unit==='dia'?' <i class="sub">parcial</i>':'')+'</td><td class="n">'+fmtMoney0(r.spend)+'</td><td class="n">'+fmtInt(r.leads)+'</td><td class="n strong">'+(c!=null?fmtMoney(c):'—')+'</td><td class="n">'+(pc==null?'—':'<span class="chip'+(pc<=-5?' good':pc>=5?' bad':'')+'">'+pctSign(pc)+'</span>')+'</td></tr>'; }).join('')+
        '</tbody></table></div>';
      h+='<p class="empty" style="margin-top:8px">'+P('Barra verde = pelo menos 10% abaixo da média do período; vermelha = 10% acima; cinza = {0} sem lead. A linha tracejada é a média. O {0} mais recente ainda é parcial.',T(ds.unit))+'</p>';
    }
    h+='</div>';
    cut('sets');
    // tree
    h+='<div class="panel'+((state.err[side].adsets||state.err[side].ads)?' err':'')+'"><h3>Conjuntos e anúncios <small>quem gera os leads</small></h3>';
    if(state.err[side].adsets) h+=panelErr(side,'adsets');
    else if(!tree.sets.length) h+='<p class="empty">'+(state.data[side].adsets?'Sem entrega no período.':'Carregando…')+'</p>';
    else{
      const totL=tree.sets.reduce((x,s)=>x+s.leads,0)||1;
      const allAds=[].concat(...Object.values(tree.adsBySet)); const withL=allAds.filter(a=>a.leads>=3&&a.cpl!=null);
      let best=withL.length>1?withL.reduce((m,a)=>a.cpl<m.cpl?a:m):null, worst=withL.length>1?withL.reduce((m,a)=>a.cpl>m.cpl?a:m):null; if(best&&worst&&worst.cpl<best.cpl*1.15){best=null;worst=null;}
      const adRows=(list,maxL)=>list.length?'<table class="adt"><thead><tr><th>Anúncio</th><th>Leads</th><th>Gasto</th><th>Custo/lead</th></tr></thead><tbody>'+list.map(a=>{ const tag=a===best?'<span class="tag good">mais barato</span>':a===worst?'<span class="tag warn">mais caro</span>':''; return '<tr'+(a.status&&a.status!=='ACTIVE'?' class="off"':'')+'><td><div class="adn"><span class="t" title="'+esc(a.name)+'">'+esc(a.name)+'</span>'+(a.status&&a.status!=='ACTIVE'?statusTag(a.status):'')+tag+'</div></td><td><div class="lb"><div class="track"><div class="fill" style="width:'+(a.leads/maxL*100)+'%"></div></div><span class="c">'+fmtInt(a.leads)+'</span></div></td><td class="n">'+fmtMoney0(a.spend)+'</td><td class="n strong">'+(a.cpl!=null?fmtMoney(a.cpl):'—')+'</td></tr>'; }).join('')+'</tbody></table>':'<p class="empty">Sem anúncios com entrega.</p>';
      const maxAdL=Math.max(1,...allAds.map(a=>a.leads));
      h+=tree.sets.map(s=>{ const open=s.status==='ACTIVE'||tree.sets.length===1;
        return '<details class="setcard"'+(open?' open':'')+'><summary><div class="setname"><span class="t" title="'+esc(s.name)+'">'+esc(s.name)+'</span>'+statusTag(s.status)+'</div><div class="setstats"><div><span class="l">Leads</span><span class="v">'+fmtInt(s.leads)+'</span><span class="s">'+P('{0}% da campanha',Math.round(s.leads/totL*100))+'</span></div><div><span class="l">Gasto</span><span class="v">'+fmtMoney0(s.spend)+'</span></div><div><span class="l">Custo/lead</span><span class="v">'+(s.leads?fmtMoney(s.spend/s.leads):'—')+'</span></div></div></summary>'+adRows(tree.adsBySet[s.name]||[],maxAdL)+'</details>'; }).join('');
      const loose=tree.adsBySet['']||[];
      if(loose.length) h+='<details class="setcard" open><summary><div class="setname"><span class="t">Anúncios sem conjunto identificado</span></div></summary>'+adRows(loose,maxAdL)+'</details>';
      if(state.err[side].ads) h+=panelErr(side,'ads');
    }
    h+='</div>';
    cut('states');
    // states
    h+='<div class="panel'+(state.err[side].adsets?' err':'')+'"><h3>Estados <small>onde os leads foram captados</small></h3>';
    if(!tree.states.length) h+='<p class="empty">'+(state.data[side].adsets?'Sem dados por estado.':'Carregando…')+'</p>';
    else{ const maxL=Math.max(1,...tree.states.map(s=>s.leads));
      h+='<div class="tblwrap"><table class="t"><thead><tr><th>Estado</th><th></th><th>Leads</th><th>Gasto</th><th>Custo/lead</th><th>CTR</th></tr></thead><tbody>'+
        tree.states.map(s=>'<tr><td>'+esc(s.name)+'</td><td><div class="track"><div class="fill" style="width:'+(s.leads/maxL*100)+'%"></div></div></td><td class="n">'+fmtInt(s.leads)+'</td><td class="n">'+fmtMoney0(s.spend)+'</td><td class="n">'+(s.leads?fmtMoney(s.spend/s.leads):'—')+'</td><td class="n">'+(s.imp?fmtPct(s.clicks/s.imp*100):'—')+'</td></tr>').join('')+'</tbody></table></div>'; }
    h+='</div>';
    cut('demo');
    // audience reached
    const au=audience(side);
    h+='<div class="panel'+(state.err[side].demo?' err':'')+'"><h3>Público alcançado <small>idade × gênero · leads e custo</small></h3>';
    if(state.err[side].demo) h+=panelErr(side,'demo');
    else if(!au.ages.length) h+='<p class="empty">'+(state.data[side].demo?'Sem dados demográficos.':'Carregando…')+'</p>';
    else{
      const totalL=au.genders.reduce((s,g)=>s+g.leads,0)||1;
      h+='<div class="gsplit">'+au.genders.filter(g=>g.g!=='unknown'||g.leads>0).map(g=>'<div class="gcard"><span class="l">'+esc(GENDER[g.g]||g.g)+'</span><span class="v">'+fmtInt(g.leads)+' <small>'+Math.round(g.leads/totalL*100)+'%</small></span><span class="s">'+(g.leads?fmtMoney(g.spend/g.leads):'—')+'/lead · '+fmtMoney0(g.spend)+'</span></div>').join('')+'</div>';
      const maxL=Math.max(1,...au.ages.map(a=>a.leads));
      h+='<div class="tblwrap"><table class="t agetbl"><thead><tr><th>Idade</th><th></th><th>Leads</th><th>Mulheres</th><th>Homens</th><th>Custo/lead</th></tr></thead><tbody>'+
        au.ages.map(a=>{ const f=a.g.female||{spend:0,leads:0}, m=a.g.male||{spend:0,leads:0};
          return '<tr><td>'+esc(a.age)+'</td><td><div class="track"><div class="fill" style="width:'+(a.leads/maxL*100)+'%"></div></div></td><td class="n">'+fmtInt(a.leads)+'</td><td class="n sub">'+fmtInt(f.leads)+(f.leads?' <i>'+esc(fmtMoney(f.spend/f.leads))+'</i>':'')+'</td><td class="n sub">'+fmtInt(m.leads)+(m.leads?' <i>'+esc(fmtMoney(m.spend/m.leads))+'</i>':'')+'</td><td class="n">'+(a.leads?fmtMoney(a.spend/a.leads):'—')+'</td></tr>'; }).join('')+'</tbody></table></div>';
      if(au.devs.length) h+='<p class="empty" style="margin-top:8px">'+T('Aparelhos:')+' '+au.devs.map(d=>esc(d.name)+' '+fmtInt(d.leads)+' '+T(d.leads===1?'lead':'leads')+(d.cpl!=null?P(' a {0}',esc(fmtMoney(d.cpl))):'')).join(' · ')+'</p>';
    }
    h+='</div>';
    cut('targ');
    // targeting
    const tg=targeting(side);
    h+='<div class="panel'+(state.err[side].targ?' err':'')+'"><h3>Segmentação configurada <small>o que está definido em cada conjunto</small></h3>';
    if(state.err[side].targ) h+=panelErr(side,'targ');
    else if(!tg.length) h+='<p class="empty">'+(state.data[side].targ?'Sem conjuntos.':'Carregando…')+'</p>';
    else h+=tg.map(s=>{ const open=s.status==='ACTIVE'||tg.length===1;
      return '<details class="setcard"'+(open?' open':'')+'><summary><div class="setname"><span class="t" title="'+esc(s.name)+'">'+esc(s.name)+'</span>'+statusTag(s.status)+'</div></summary><dl class="tgd">'+s.desc.map(r=>'<dt>'+esc(r.k)+'</dt><dd class="'+r.cls+'">'+esc(r.v)+'</dd>').join('')+'</dl></details>'; }).join('');
    h+='</div>';
    cut('places');
    // placements
    h+='<div class="panel'+(state.err[side].places?' err':'')+'"><h3>Posicionamentos <small>leads · custo</small></h3>';
    if(state.err[side].places) h+=panelErr(side,'places');
    else if(!pl.length) h+='<p class="empty">'+(state.data[side].places?'Sem dados por posicionamento.':'Carregando…')+'</p>';
    else{ const maxL=Math.max(1,...pl.map(p=>p.leads));
      h+='<div class="tblwrap"><table class="t"><tbody>'+pl.map(p=>'<tr><td>'+esc(p.name)+'</td><td><div class="track"><div class="fill" style="width:'+(p.leads/maxL*100)+'%"></div></div></td><td class="n">'+fmtInt(p.leads)+'</td><td class="n">'+fmtMoney0(p.spend)+'</td><td class="n">'+(p.cpl!=null?fmtMoney(p.cpl):'—')+'</td></tr>').join('')+'</tbody></table></div>'; }
    h+='</div>';
    cut('crm');
    h+='<div class="crmsep"><span>daqui para baixo: CRM · GoHighLevel</span></div>'+crmPanel(side);
    blocks.push({key:curKey,html:h});
    col.innerHTML=trHtml(blocks.map(b=>'<div class="cell" data-cell="'+b.key+'" style="grid-row:'+(CELL_ORDER.indexOf(b.key)+1)+'">'+b.html+'</div>').join(''));
  }
  function kpi(l,v,cls){ return '<div class="kpi"><span class="l">'+l+'</span><span class="v'+(cls?' '+cls:'')+'">'+v+'</span></div>'; }

  function renderCompare(){
    const A=totals('A'), B=totals('B'); const body=$('cmpBody');
    $('hA').textContent=state.sides.A?shortName(state.sides.A.name):'A'; $('hB').textContent=state.sides.B?shortName(state.sides.B.name):'B';
    if(!A&&!B){ body.innerHTML=trHtml('<tr><td colspan="4" style="text-align:left;color:var(--ink-3)">Aguardando dados…</td></tr>'); return; }
    const rows=[
      ['Gasto', A&&A.spend, B&&B.spend, fmtMoney, 'info'],
      ['Leads', A&&A.leads, B&&B.leads, fmtInt, 'info'],
      ['Custo por lead', A&&A.cpl, B&&B.cpl, fmtMoney, 'lower'],
      ['CTR', A&&A.ctr, B&&B.ctr, fmtPct, 'higher'],
      ['CPM', A&&A.cpm, B&&B.cpm, fmtMoney, 'lower'],
      ['Frequência', A&&A.freq, B&&B.freq, fmtX, 'lower'],
      ['Alcance', A&&A.reach, B&&B.reach, fmtInt, 'info']
    ];
    body.innerHTML=trHtml(rows.map(([l,a,b,f,mode])=>{
      let d='—', cls='flat';
      if(a!=null&&b!=null&&a!==0){ const p=(b-a)/Math.abs(a)*100; d=(p>0?'+':'')+p.toLocaleString(LOC,{maximumFractionDigits:0})+'%';
        if(mode==='lower') cls=p<-2?'up':p>2?'down':'flat'; else if(mode==='higher') cls=p>2?'up':p<-2?'down':'flat'; else cls='flat'; }
      return '<tr><td>'+l+'</td><td class="n a">'+(a==null?'…':f(a))+'</td><td class="n b">'+(b==null?'…':f(b))+'</td><td><span class="d '+cls+'">'+d+'</span></td></tr>';
    }).join(''));
  }

  // ---------- overview (all campaigns) ----------
  const OVIEWS=['monthly','region','places','demo'];
  const MONTHS=I18N.months;
  const selPO=$('selPO'), dtFrom=$('dtFrom'), dtTo=$('dtTo'), btnO=$('btnRefreshO'), bannerO=$('bannerO'), stLiveO=$('stLiveO'), stUpdO=$('stUpdO'), allBody=$('allBody');
  const selPC=$('selPC'), dtFromC=$('dtFromC'), dtToC=$('dtToC'), btnC=$('btnRefreshC'), stLiveC=$('stLiveC'), stUpdC=$('stUpdC'), crmBody=$('crmBody');
  const selAnC=$('selAnC'), selAnP=$('selAnP'), inAnT=$('inAnT'), btnAn=$('btnRefreshAn'), bannerAn=$('bannerAn'), stLiveAn=$('stLiveAn'), stUpdAn=$('stUpdAn');
  function oInputs(){
    const per=state.oPeriod; const base={level:'campaign'}; const f=['id','name','effective_status','amount_spent','impressions','clicks','results','cost_per_result'];
    return {
      monthly: baseInput(Object.assign({},base,per,{time_increment:'monthly',fields:f})),
      region:  baseInput(Object.assign({},base,per,{breakdowns:['region'],fields:['id','name','amount_spent','impressions','clicks','results','cost_per_result']})),
      places:  baseInput(Object.assign({},base,per,{breakdowns:['publisher_platform','platform_position'],fields:['id','name','amount_spent','impressions','clicks','results','cost_per_result']})),
      demo:    baseInput(Object.assign({},base,per,{breakdowns:['age','gender'],fields:['id','name','amount_spent','impressions','clicks','results','cost_per_result']}))
    };
  }
  function subscribeO(){
    state.subs.O.forEach(u=>{ try{u();}catch(e){} }); state.subs.O=[];
    state.data.O={}; state.err.O={}; state.upd.O=null; renderAll();
    if(!state.mcp || state.mode!=='all') return;
    const ins=oInputs();
    OVIEWS.forEach(v=>{ state.subs.O.push(watch(ins[v], (rows,at)=>{ state.data.O[v]=rows; delete state.err.O[v]; state.upd.O=Math.max(state.upd.O||0,at); renderAll(); updStatusO(); },
      e=>{ state.err.O[v]=e; if(AUTHZ.has(e&&e.code)) delete state.data.O[v]; renderAll(); updStatusO(); })); });
  }
  function updStatusO(){
    const errs=Object.values(state.err.O);
    if(errs.length===OVIEWS.length){ const c=errs[0].code; if(errs.every(e=>e.code===c)){ bannerO.hidden=false; bannerO.className='banner '+(AUTHZ.has(c)?'bad':'warn'); bannerO.innerHTML=trHtml(errText(errs[0])); stLiveO.innerHTML='<span class="dot err"></span>'+T('Sem conexão com o Gerenciador'); return; } }
    bannerO.hidden=true; stLiveO.innerHTML='<span class="dot live"></span>'+T('Ao vivo · atualização automática a cada 5 min');
    stUpdO.textContent= state.upd.O? P('Última atualização {0}', I18N.fmtTime(state.upd.O)) : '';
  }
  function agg(rows, keyFn, nameFn){
    const m={}; rows.forEach(r=>{ const k=keyFn(r); if(k==null) return; const o=m[k]||(m[k]={key:k,name:nameFn?nameFn(r):k,spend:0,leads:0,other:0,imp:0,clicks:0,status:r.effective_status,label:null});
      o.spend+=num(r.amount_spent)||0; o.imp+=num(r.impressions)||0; o.clicks+=num(r.clicks)||0; if(isLeadResult(r)) o.leads+=leads(r); else { o.other+=leads(r); o.label=o.label||resultLabel(r); } if(r.effective_status==='ACTIVE') o.status='ACTIVE'; });
    return Object.values(m);
  }
  function overview(){
    const rows=state.data.O.monthly||[];
    const camps=agg(rows, r=>r.id, r=>r.name).filter(c=>c.spend>0.5||c.leads>0).sort((a,b)=>b.leads-a.leads||b.spend-a.spend);
    const months=agg(rows, r=>(r.date_start||'').slice(0,7)).filter(m=>m.key).sort((a,b)=>a.key<b.key?-1:1);
    months.forEach(m=>{ const y=+m.key.slice(0,4), mo=+m.key.slice(5,7); m.q=y+'-T'+Math.ceil(mo/3); m.label=MONTHS[mo-1]+'/'+String(y).slice(2); m.active=rows.filter(r=>(r.date_start||'').slice(0,7)===m.key&&(num(r.amount_spent)||0)>0.5).length; });
    const quarters={}; months.forEach(m=>{ const q=quarters[m.q]||(quarters[m.q]={key:m.q,label:P('{0}º tri {1}',m.q.slice(5,7).replace('T',''),m.q.slice(0,4)),spend:0,leads:0,imp:0,clicks:0,months:[]}); q.spend+=m.spend; q.leads+=m.leads; q.imp+=m.imp; q.clicks+=m.clicks; q.months.push(m); });
    const tot=camps.reduce((t,c)=>({spend:t.spend+c.spend,leads:t.leads+c.leads,imp:t.imp+c.imp,clicks:t.clicks+c.clicks,active:t.active+(c.status==='ACTIVE'?1:0)}),{spend:0,leads:0,imp:0,clicks:0,active:0});
    const regions=agg(state.data.O.region||[], r=>r.region).filter(x=>x.spend>0.5||x.leads>0).sort((a,b)=>b.leads-a.leads||b.spend-a.spend);
    const places=agg(state.data.O.places||[], r=>(r.publisher_platform||'')+'/'+(r.platform_position||''), r=>placeName(r.publisher_platform,r.platform_position)).filter(x=>x.spend>0.5||x.leads>0).sort((a,b)=>b.leads-a.leads||b.spend-a.spend);
    const demoRows=state.data.O.demo||[];
    const ages=agg(demoRows, r=>r.age).filter(x=>x.spend>0.5||x.leads>0).sort((a,b)=>AGES.indexOf(a.key)-AGES.indexOf(b.key));
    const genders=agg(demoRows, r=>r.gender, r=>GENDER[r.gender]||r.gender).filter(x=>(x.spend>0.5||x.leads>0)&&x.key!=='unknown').sort((a,b)=>b.leads-a.leads);
    return {camps, months, quarters:Object.values(quarters).sort((a,b)=>a.key<b.key?-1:1), tot, regions, places, ages, genders};
  }
  function barTable(list, cols){ // list items: {name,spend,leads,imp,clicks,status,label}
    const maxL=Math.max(1,...list.map(x=>x.leads));
    return '<div class="tblwrap"><table class="t"><thead><tr><th>'+cols[0]+'</th><th></th><th>Leads</th><th>Gasto</th><th>Custo/lead</th><th>CTR</th></tr></thead><tbody>'+
      list.map(x=>'<tr'+(x.status&&x.status!=='ACTIVE'&&cols[1]?' class="off"':'')+'><td><div class="cname"><span class="t" title="'+esc(x.name)+'">'+esc(shortName(x.name))+'</span>'+(cols[1]?(x.status==='ACTIVE'?statusTag('ACTIVE'):''):'')+(x.label?'<span class="tag info">'+esc(T(x.label))+': '+fmtInt(x.other)+'</span>':'')+'</div></td><td><div class="track"><div class="fill" style="width:'+(x.leads/maxL*100)+'%"></div></div></td><td class="n">'+fmtInt(x.leads)+'</td><td class="n">'+fmtMoney0(x.spend)+'</td><td class="n">'+(x.leads?fmtMoney(x.spend/x.leads):'—')+'</td><td class="n">'+(x.imp?fmtPct(x.clicks/x.imp*100):'—')+'</td></tr>').join('')+'</tbody></table></div>';
  }
  function renderAll(){
    if(state.mode!=='all') return;
    const o=overview(); const loading=!state.data.O.monthly; const e=state.err.O;
    let h='';
    const t=o.tot; const cpl=t.leads?t.spend/t.leads:null;
    h+='<div class="okpis">'+kpiD('Gasto total',loading?'…':fmtMoney0(t.spend),o.months.length?o.months.length+' '+T(o.months.length===1?'mês':'meses'):'')+kpiD('Leads',loading?'…':fmtInt(t.leads),'formulário + site')+kpiD('Custo por lead',loading?'…':fmtMoney(cpl),'geral da conta')+kpiD('CTR',loading?'…':(t.imp?fmtPct(t.clicks/t.imp*100):'—'),'cliques ÷ impressões')+kpiD('CPM',loading?'…':(t.imp?fmtMoney(t.spend/t.imp*1000):'—'),'custo por mil')+kpiD('Campanhas',loading?'…':fmtInt(o.camps.length),(t.active?P(t.active>1?'{0} ativas':'{0} ativa',t.active):T('nenhuma ativa')))+'</div>';
    if(e.monthly) h+='<div class="panel err"><p class="perr">'+errText(e.monthly)+'</p></div>';
    // months & quarters
    h+='<div class="panel"><h3>Gasto e leads por mês <small>com subtotal por trimestre</small></h3>';
    if(loading) h+='<p class="empty">Carregando…</p>';
    else if(!o.months.length) h+='<p class="empty">Sem gasto no período.</p>';
    else{ const maxS=Math.max(1,...o.months.map(m=>m.spend));
      h+='<div class="tblwrap"><table class="t"><thead><tr><th>Mês</th><th></th><th>Gasto</th><th>Leads</th><th>Custo/lead</th><th>Campanhas</th></tr></thead><tbody>'+
        o.quarters.map(q=>q.months.map(m=>'<tr><td>'+esc(m.label)+'</td><td><div class="track"><div class="fill" style="width:'+(m.spend/maxS*100)+'%"></div></div></td><td class="n">'+fmtMoney0(m.spend)+'</td><td class="n">'+fmtInt(m.leads)+'</td><td class="n">'+(m.leads?fmtMoney(m.spend/m.leads):'—')+'</td><td class="n">'+m.active+'</td></tr>').join('')+
          '<tr class="q"><td>'+esc(q.label)+'</td><td></td><td class="n">'+fmtMoney0(q.spend)+'</td><td class="n">'+fmtInt(q.leads)+'</td><td class="n">'+(q.leads?fmtMoney(q.spend/q.leads):'—')+'</td><td></td></tr>').join('')+
        '<tr class="tot"><td>Total do período</td><td></td><td class="n">'+fmtMoney0(t.spend)+'</td><td class="n">'+fmtInt(t.leads)+'</td><td class="n">'+fmtMoney(cpl)+'</td><td></td></tr></tbody></table></div>';
      if(o.quarters.length>1){ const q1=o.quarters[o.quarters.length-2], q2=o.quarters[o.quarters.length-1]; const c1=q1.leads?q1.spend/q1.leads:null, c2=q2.leads?q2.spend/q2.leads:null;
        h+='<p class="empty" style="margin-top:8px">'+P('{0} vs {1}: gasto {2}, leads {3}',esc(q2.label),esc(q1.label),pctTxt(q2.spend,q1.spend),pctTxt(q2.leads,q1.leads))+(c1&&c2?P(', custo por lead {0}',pctTxt(c2,c1)):'')+'.</p>'; } }
    h+='</div>';
    // campaigns
    h+='<div class="panel"><h3>Leads por campanha <small>no período selecionado</small></h3>';
    if(loading) h+='<p class="empty">Carregando…</p>'; else if(!o.camps.length) h+='<p class="empty">Nenhuma campanha com gasto no período.</p>';
    else h+=barTable(o.camps,['Campanha',true])+'<p class="empty" style="margin-top:8px">Campanhas cujo objetivo não é lead (tráfego, alcance) aparecem com etiqueta e não entram na contagem de leads.</p>';
    h+='</div>';
    // regions + placements
    h+='<div class="grid2">';
    h+='<div class="panel'+(e.region?' err':'')+'"><h3>Estados <small>todas as campanhas</small></h3>'+(e.region?'<p class="perr">'+errText(e.region)+'</p>':(!state.data.O.region?'<p class="empty">Carregando…</p>':(o.regions.length?barTable(o.regions,['Estado']):'<p class="empty">Sem dados.</p>')))+'</div>';
    h+='<div class="panel'+(e.places?' err':'')+'"><h3>Posicionamentos <small>todas as campanhas</small></h3>'+(e.places?'<p class="perr">'+errText(e.places)+'</p>':(!state.data.O.places?'<p class="empty">Carregando…</p>':(o.places.length?barTable(o.places,['Posicionamento']):'<p class="empty">Sem dados.</p>')))+'</div>';
    h+='</div>';
    // demo
    h+='<div class="grid2">';
    h+='<div class="panel'+(e.demo?' err':'')+'"><h3>Faixa etária <small>todas as campanhas</small></h3>'+(e.demo?'<p class="perr">'+errText(e.demo)+'</p>':(!state.data.O.demo?'<p class="empty">Carregando…</p>':(o.ages.length?barTable(o.ages,['Idade']):'<p class="empty">Sem dados.</p>')))+'</div>';
    h+='<div class="panel'+(e.demo?' err':'')+'"><h3>Gênero <small>todas as campanhas</small></h3>'+(e.demo?'':(!state.data.O.demo?'<p class="empty">Carregando…</p>':(o.genders.length?barTable(o.genders,['Gênero']):'<p class="empty">Sem dados.</p>')))+'</div>';
    h+='</div>';
    h+='<p class="empty crmlink">'+P('Funil, atendentes e receita destes leads ficam na aba <b>CRM · GoHighLevel</b>.')+'</p>';
    allBody.innerHTML=trHtml(h);
  }
  function crmOverview(o){
    let h='<div class="panel"><h3>Funil e receita <small>leads deste período dentro do CRM</small></h3>';
    if(state.crm.err){ return h+'<p class="perr">'+crmErrText(state.crm.err)+'</p></div>'; }
    if(!state.crm.data){ return h+'<p class="empty">Carregando dados do CRM…</p></div>'; }
    const d=state.crm.data; const list=(d.campaigns||[]).slice().sort((a,b)=>b.wonValue-a.wonValue||b.contacts-a.contacts);
    if(!list.length){ return h+'<p class="empty">Nenhum contato com atribuição de campanha no período.</p></div>'; }
    const spendBy={}; (o.camps||[]).forEach(c=>{ spendBy[String(c.key)]=c.spend; });
    const nameBy={}; (o.camps||[]).forEach(c=>{ nameBy[String(c.key)]=c.name; });
    const tot=list.reduce((t,c)=>({contacts:t.contacts+c.contacts,opp:t.opp+c.withOpportunity,won:t.won+c.won,value:t.value+c.wonValue}),{contacts:0,opp:0,won:0,value:0});
    const totSpend=(o.tot&&o.tot.spend)||0;
    h+='<div class="okpis" style="margin-bottom:12px">'+
      kpiD('Contatos no CRM', '<span'+ldAttr({kind:'all'})+'>'+fmtInt(tot.contacts)+'</span>', d.totals?P('{0} deletados · {1} sem atribuição',fmtInt(d.totals.discarded||0),fmtInt(d.totals.unmatched)):'')+
      kpiD('Oportunidades', fmtInt(tot.opp), tot.contacts?P('{0}% dos contatos',Math.round(tot.opp/tot.contacts*100)):'')+
      kpiD('Fechados', fmtInt(tot.won), tot.opp?P('{0}% das oportunidades',Math.round(tot.won/tot.opp*100)):'')+
      kpiD('Receita', fmtMoney0(tot.value), tot.won?P('{0} por cliente',fmtMoney(tot.value/tot.won)):'')+
      kpiD('Custo por fechado', tot.won?fmtMoney(totSpend/tot.won):'—', 'gasto ÷ clientes')+
      kpiD('Retorno', (totSpend&&tot.value)?fmtX(tot.value/totSpend)+'×':'—', 'receita ÷ gasto')+
      '</div>';
    const maxC=Math.max(1,...list.map(c=>c.contacts));
    h+='<div class="tblwrap"><table class="t"><thead><tr><th>Campanha</th><th></th><th>Contatos</th><th>Deletados</th><th>Oportun.</th><th>Fechados</th><th>Receita</th><th>Custo/fechado</th></tr></thead><tbody>'+
      list.map(c=>{ const id=String(c.campaignId||''); const sp=spendBy[id]; const nm=nameBy[id]||c.campaignName||('Campanha '+id);
        const sp0={camp:c.campaignId,campName:c.campaignId?undefined:c.campaignName,campLabel:nm};
        return '<tr><td><div class="cname"><span class="t" title="'+esc(nm)+'">'+esc(shortName(nm))+'</span></div></td><td><div class="track"><div class="fill" style="width:'+(c.contacts/maxC*100)+'%"></div></div></td><td class="n"><span'+ldAttr(Object.assign({kind:'all'},sp0))+'>'+fmtInt(c.contacts)+'</span></td><td class="n" title="'+esc(discardBreakdown(c.discardedBy))+'"><span'+ldAttr(Object.assign({kind:'discarded'},sp0))+'>'+fmtInt(c.discarded||0)+'</span>'+(c.contacts&&c.discarded?' <i class="sub">'+Math.round(c.discarded/c.contacts*100)+'%</i>':'')+'</td><td class="n"><span'+ldAttr(Object.assign({kind:'opp'},sp0))+'>'+fmtInt(c.withOpportunity)+'</span></td><td class="n"><span'+ldAttr(Object.assign({kind:'won'},sp0))+'>'+fmtInt(c.won)+'</span></td><td class="n">'+fmtMoney0(c.wonValue)+'</td><td class="n">'+((sp!=null&&c.won)?fmtMoney(sp/c.won):'—')+'</td></tr>'; }).join('')+
      '</tbody></table></div>';
    h+='<p class="empty" style="margin-top:8px">Contatos e oportunidades criados dentro do período escolhido. Um lead que fecha semanas depois aparece no período em que o contato entrou.</p>';
    h+='</div>';
    h+=agentsPanel(d);
    h+=leadsPanel(d, o);
    return h;
  }
  function agentsPanel(d){
    const list=(d.agents||[]).slice();
    let h='<div class="panel"><h3>Atendentes <small>para quem os leads do período foram distribuídos</small></h3>';
    if(!list.length) return h+'<p class="empty">Sem contatos no período.</p></div>';
    const maxC=Math.max(1,...list.map(a=>a.contacts));
    h+='<div class="tblwrap"><table class="t"><thead><tr><th>Atendente</th><th></th><th>Leads</th><th>Deletados</th><th>Oportun.</th><th>Fechados</th><th>Taxa</th><th>Receita</th></tr></thead><tbody>'+
      list.map(a=>'<tr'+(a.agentId?'':' class="off"')+'><td>'+esc(a.name)+'</td><td><div class="track"><div class="fill" style="width:'+(a.contacts/maxC*100)+'%"></div></div></td><td class="n"><span'+ldAttr({kind:'all',agent:a.agentId||'',agentLabel:a.name})+'>'+fmtInt(a.contacts)+'</span></td><td class="n"><span'+ldAttr({kind:'discarded',agent:a.agentId||'',agentLabel:a.name})+'>'+fmtInt(a.discarded||0)+'</span></td><td class="n">'+fmtInt(a.withOpportunity)+'</td><td class="n">'+fmtInt(a.won)+'</td><td class="n">'+(a.contacts?Math.round(a.won/a.contacts*100)+'%':'—')+'</td><td class="n">'+fmtMoney0(a.wonValue)+'</td></tr>').join('')+
      '</tbody></table></div>';
    const none=list.find(a=>!a.agentId);
    if(none&&none.contacts) h+='<p class="empty" style="margin-top:8px">'+P('{0} leads do período estão sem atendente atribuído no CRM.',fmtInt(none.contacts))+'</p>';
    h+='<p class="empty" style="margin-top:6px">Taxa = fechados ÷ leads recebidos. Compare atendentes só dentro da mesma campanha: leads de origens diferentes não têm a mesma qualidade.</p>';
    return h+'</div>';
  }
  const leadsUi={camp:'',agent:'',st:'',q:'',limit:50};
  function leadsPanel(d, o){
    const all=d.leads||[];
    let h='<div class="panel" id="leadsPanel"><h3>Leads do período <small>quem entrou, de onde veio e com quem está</small></h3>';
    if(!all.length) return h+'<p class="empty">Sem contatos no período.</p></div>';
    const nameBy={}; (o.camps||[]).forEach(c=>{ nameBy[String(c.key)]=c.name; });
    const campName=l=> l.campaignId? (nameBy[l.campaignId]||l.campaignName||('Campanha '+l.campaignId)) : (l.campaignName||'Sem atribuição');
    const camps=[...new Set(all.map(campName))].sort();
    const agents=[...new Set(all.map(l=>l.agent))].sort();
    const q=leadsUi.q.toLowerCase();
    const rows=all.filter(l=>(!leadsUi.camp||campName(l)===leadsUi.camp)&&(!leadsUi.agent||l.agent===leadsUi.agent)&&(!leadsUi.st||(leadsUi.st==='discarded'?l.status==='discarded':leadsUi.st==='active'?l.status!=='discarded':l.status==='won'))&&(!q||String(l.name).toLowerCase().includes(q)));
    h+='<div class="lf"><select id="lfCamp"><option value="">Todas as campanhas</option>'+camps.map(c=>'<option'+(leadsUi.camp===c?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select>'+
      '<select id="lfAgent"><option value="">Todos os atendentes</option>'+agents.map(a=>'<option'+(leadsUi.agent===a?' selected':'')+'>'+esc(a)+'</option>').join('')+'</select>'+
      '<select id="lfSt"><option value="">Todos os status</option><option value="discarded"'+(leadsUi.st==='discarded'?' selected':'')+'>Só deletados</option><option value="active"'+(leadsUi.st==='active'?' selected':'')+'>Sem os deletados</option><option value="won"'+(leadsUi.st==='won'?' selected':'')+'>Só fechados</option></select>'+
      '<input id="lfQ" type="search" placeholder="Buscar nome" value="'+esc(leadsUi.q)+'"><span class="empty">'+P('{0} de {1}',fmtInt(rows.length),fmtInt(all.length))+'</span></div>';
    const show=rows.slice(0,leadsUi.limit);
    h+='<div class="tblwrap"><table class="t leads"><thead><tr><th>Data</th><th>Lead</th><th>Campanha</th><th>Atendente</th><th>Etapa</th><th>Valor</th></tr></thead><tbody>'+
      show.map(l=>'<tr><td class="n">'+esc(l.dateAdded?fmtDate(String(l.dateAdded).slice(0,10)):'—')+'</td><td><a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.name)+'</a></td><td><span class="t">'+esc(shortName(campName(l)))+'</span></td><td>'+esc(l.agent)+'</td><td>'+(l.status==='discarded'?'<span class="tag off" title="'+esc(l.discardTag||'')+'">deletado'+(l.discardTag?' · '+esc(l.discardTag):'')+'</span>':l.status==='won'?'<span class="tag good">fechado</span>':l.status==='lost'?'<span class="tag off">perdido</span>':esc(l.stage||'—'))+'</td><td class="n">'+(l.value?fmtMoney0(l.value):'—')+'</td></tr>').join('')+
      '</tbody></table></div>';
    if(rows.length>show.length) h+='<p class="empty" style="margin-top:8px"><button type="button" id="lfMore" class="tab">'+P('Mostrar mais {0}',fmtInt(Math.min(50,rows.length-show.length)))+'</button></p>';
    return h+'</div>';
  }
  crmBody.addEventListener('change',e=>{ if(e.target.id==='lfCamp'){leadsUi.camp=e.target.value;leadsUi.limit=50;renderCrmView();} else if(e.target.id==='lfAgent'){leadsUi.agent=e.target.value;leadsUi.limit=50;renderCrmView();} else if(e.target.id==='lfSt'){leadsUi.st=e.target.value;leadsUi.limit=50;renderCrmView();} });
  crmBody.addEventListener('input',e=>{ if(e.target.id==='lfQ'){ leadsUi.q=e.target.value; leadsUi.limit=50; const pos=e.target.selectionStart; renderCrmView(); const el=$('lfQ'); if(el){ el.focus(); try{el.setSelectionRange(pos,pos);}catch(x){} } } });
  crmBody.addEventListener('click',e=>{ if(e.target.id==='lfMore'){ leadsUi.limit+=50; renderCrmView(); } });

  // ---------- CRM tab ----------
  function crmCtx(){
    const rows=state.data.C.camps||[];
    const camps=agg(rows, r=>r.id, r=>r.name).filter(c=>c.spend>0.5||c.leads>0).sort((a,b)=>b.spend-a.spend);
    const tot=camps.reduce((t,c)=>({spend:t.spend+c.spend,leads:t.leads+c.leads}),{spend:0,leads:0});
    return {camps, tot};
  }
  function renderCrmView(){
    if(state.mode!=='crm') return;
    crmBody.innerHTML=trHtml(crmOverview(crmCtx()));
  }
  function cInputs(){
    return { camps: baseInput(Object.assign({level:'campaign'}, state.cPeriod, {fields:['id','name','effective_status','amount_spent','impressions','clicks','results','cost_per_result']})) };
  }
  function subscribeC(){
    state.subs.C.forEach(u=>{ try{u();}catch(e){} }); state.subs.C=[];
    state.data.C={}; state.err.C={}; state.upd.C=null; renderCrmView();
    if(!state.mcp || state.mode!=='crm') return;
    loadCrm();
    const ins=cInputs();
    state.subs.C.push(watch(ins.camps, (rows,at)=>{ state.data.C.camps=rows; delete state.err.C.camps; state.upd.C=Math.max(state.upd.C||0,at); renderCrmView(); updStatusC(); },
      e=>{ state.err.C.camps=e; renderCrmView(); updStatusC(); }));
  }
  function updStatusC(){
    const bad=state.crm.err;
    if(bad){ stLiveC.innerHTML='<span class="dot err"></span>'+T('CRM sem resposta'); }
    else if(state.crm.data){ stLiveC.innerHTML='<span class="dot live"></span>'+T('Ao vivo · CRM + gasto da Meta, a cada 5 min'); }
    else stLiveC.innerHTML='<span class="dot"></span>'+T('Carregando o CRM…');
    stUpdC.textContent= state.upd.C? P('Última atualização {0}', I18N.fmtTime(state.upd.C)) : '';
  }
  function readCPeriod(){
    const v=selPC.value, custom=v==='custom';
    $('rangeBoxC').hidden=!custom; $('rangeBoxC2').hidden=!custom;
    if(custom){ if(!dtFromC.value||!dtToC.value) return false; if(dtFromC.value>dtToC.value) return false; state.cPeriod={time_range:JSON.stringify({since:dtFromC.value,until:dtToC.value})}; }
    else state.cPeriod={date_preset:v};
    try{ localStorage.setItem('metaCrmP', JSON.stringify({v, from:dtFromC.value, to:dtToC.value})); }catch(e){}
    return true;
  }
  selPC.addEventListener('change',()=>{ if(readCPeriod()){ state.crm={key:null,data:null,err:null,loading:false}; leadsUi.limit=50; subscribeC(); } });
  dtFromC.addEventListener('change',()=>{ if(readCPeriod()) subscribeC(); });
  dtToC.addEventListener('change',()=>{ if(readCPeriod()) subscribeC(); });
  btnC.addEventListener('click',()=>{ if(!state.mcp) return; btnC.disabled=true; state.crm={key:null,data:null,err:null,loading:false}; loadCrm(); refreshAll(); setTimeout(()=>{btnC.disabled=false;},1500); });
  try{ const sv=JSON.parse(localStorage.getItem('metaCrmP')||'null'); if(sv&&sv.v){ selPC.value=sv.v; dtFromC.value=sv.from||''; dtToC.value=sv.to||''; } }catch(e){}
  if(!dtToC.value){ const d=new Date(); dtToC.value=d.toISOString().slice(0,10); }
  if(!dtFromC.value){ const d=new Date(); d.setDate(d.getDate()-30); dtFromC.value=d.toISOString().slice(0,10); }
  readCPeriod();
  function kpiD(l,v,d){ return '<div class="kpi"><span class="l">'+l+'</span><span class="v">'+v+'</span>'+(d?'<span class="d">'+esc(d)+'</span>':'')+'</div>'; }
  function pctTxt(b,a){ if(!a) return '—'; const p=(b-a)/Math.abs(a)*100; return (p>0?'+':'')+p.toLocaleString(LOC,{maximumFractionDigits:0})+'%'; }

  function readOPeriod(){
    const v=selPO.value; const custom=v==='custom';
    $('rangeBox').hidden=!custom; $('rangeBox2').hidden=!custom;
    if(custom){ if(!dtFrom.value||!dtTo.value) return false; if(dtFrom.value>dtTo.value){ bannerO.hidden=false; bannerO.className='banner warn'; bannerO.textContent='A data inicial precisa ser anterior à final.'; return false; } state.oPeriod={time_range:JSON.stringify({since:dtFrom.value,until:dtTo.value})}; }
    else state.oPeriod={date_preset:v};
    try{ localStorage.setItem('metaAllP', JSON.stringify({v, from:dtFrom.value, to:dtTo.value})); }catch(e){}
    return true;
  }
  selPO.addEventListener('change',()=>{ if(readOPeriod()){ state.crm={key:null,data:null,err:null,loading:false}; subscribeO(); } });
  dtFrom.addEventListener('change',()=>{ if(readOPeriod()) subscribeO(); });
  dtTo.addEventListener('change',()=>{ if(readOPeriod()) subscribeO(); });
  btnO.addEventListener('click', async()=>{ if(!state.mcp) return; btnO.disabled=true; try{ state.crm={key:null,data:null,err:null,loading:false}; loadCrm(); refreshAll(); }catch(e){} setTimeout(()=>{btnO.disabled=false;},1500); });
  try{ const sv=JSON.parse(localStorage.getItem('metaAllP')||'null'); if(sv&&sv.v){ selPO.value=sv.v; dtFrom.value=sv.from||''; dtTo.value=sv.to||''; } }catch(e){}
  if(!dtTo.value){ const d=new Date(); dtTo.value=d.toISOString().slice(0,10); }
  if(!dtFrom.value){ const d=new Date(); d.setDate(d.getDate()-90); dtFrom.value=d.toISOString().slice(0,10); }
  readOPeriod();


  // ================= Análise da campanha =================
  // Diagnóstico por regras: cada sinal mostra o número que o sustenta.
  // Não adivinha nada — só aplica os critérios da Meta e as contas do painel.
  const AN_VIEWS=['totals','daily','adsets','ads','places','demo','learn'];
  function anInputs(){
    const camp=state.anCamp; if(!camp) return null;
    const ins=inputsFor(camp.id, state.anPeriod);
    ins.learn=baseInput({level:'adset',filtering:[{field:'campaign.id',operator:'IN',value:[camp.id]}],date_preset:state.anPeriod,
      fields:['id','name','effective_status','amount_spent','results','cost_per_result','learning_stage_info']});
    return ins;
  }
  function anDays(){
    return (state.data.N.daily||[]).map(r=>({d:r.date_start,spend:num(r.amount_spent)||0,leads:leads(r),imp:num(r.impressions)||0,clicks:num(r.clicks)||0}))
      .filter(r=>r.d).sort((a,b)=>a.d<b.d?-1:1);
  }
  const todayISO=()=>{ const d=new Date(); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10); };
  function cplOf(rows){ const s=rows.reduce((x,r)=>x+r.spend,0), l=rows.reduce((x,r)=>x+r.leads,0); return l? s/l : null; }
  function sig(key,level,title,value,note){ return {key,level,title,value,note}; }

  function analyze(){
    const t=totals('N'); const all=anDays(); const tree=adsetTree('N'); const pl=placements('N');
    const days=all.filter(r=>r.d!==todayISO());           // o dia de hoje é parcial
    const spent=days.reduce((s,r)=>s+r.spend,0), lds=days.reduce((s,r)=>s+r.leads,0);
    const cpl=lds? spent/lds : null;
    const target=state.anTarget;
    const signals=[]; const actions=[];

    // --- 1. fase de aprendizagem ---
    const learn=(state.data.N.learn||[]).filter(r=>r.effective_status==='ACTIVE');
    const stages=learn.map(r=>({name:r.name||r.id, st:((r.learning_stage_info||{}).status||'').toUpperCase(), n:num((r.learning_stage_info||{}).conversions)}));
    const inLearning=stages.filter(s=>s.st==='LEARNING');
    const failed=stages.filter(s=>s.st==='FAIL'||s.st==='LEARNING_LIMITED');
    if(failed.length) signals.push(sig('learn','bad',T('Fase de aprendizagem'),T('travada'),
      P('{0} não junta 50 conversões em 7 dias e a Meta parou de otimizar. Isso encarece o lead. Amplie o público, junte conjuntos ou aumente o orçamento do conjunto.',failed.map(s=>s.name).join(', '))));
    else if(inLearning.length) signals.push(sig('learn','warn',T('Fase de aprendizagem'),T('em andamento'),
      P('{0} ainda está aprendendo. Não mexa em segmentação, criativo, formulário nem em orçamento acima de 20% — qualquer uma dessas coisas reinicia a contagem.',inLearning.map(s=>s.name).join(', '))));
    else if(stages.length) signals.push(sig('learn','ok',T('Fase de aprendizagem'),T('concluída'),
      T('Os conjuntos ativos já saíram do aprendizado. A entrega está estável e dá para escalar com cuidado.')));

    // --- 2. volume de conversão por semana ---
    const last7=days.slice(-7), prev7=days.slice(-14,-7);
    const l7=last7.reduce((s,r)=>s+r.leads,0);
    if(days.length>=7){
      const lv=l7>=50?'ok':l7>=25?'warn':'bad';
      signals.push(sig('vol',lv,T('Leads por semana'),fmtInt(l7),
        l7>=50? T('Acima das 50 conversões por semana que a Meta pede para manter a otimização afiada.')
              : P('A Meta pede 50 conversões por semana por conjunto para otimizar bem. Faltam {0}.',fmtInt(50-l7))));
    }

    // --- 3. tendência do custo por lead ---
    const wl=days.filter(r=>r.leads>0);
    let trend=null;
    if(wl.length>=4){ const k=Math.min(3,Math.floor(wl.length/2));
      const a=cplOf(wl.slice(-2*k,-k)), b=cplOf(wl.slice(-k));
      if(a&&b) trend={k,a,b,pct:(b-a)/a*100}; }
    if(trend){
      const lv=trend.pct>=15?'bad':trend.pct>=5?'warn':trend.pct<=-5?'ok':'ok';
      signals.push(sig('trend',lv,T('Tendência do custo por lead'),pctSign(trend.pct),
        P('Últimos {0} dias com lead a {1}, contra {2} nos {0} anteriores.',trend.k,fmtMoney(trend.b),fmtMoney(trend.a))
        +' '+(trend.pct>=15? T('Subida dessa ordem costuma ser desgaste de criativo ou concorrência no leilão.') : trend.pct<=-5? T('Está barateando — bom momento para escalar.') : T('Variação dentro do normal.'))));
    }

    // --- 4. frequência ---
    if(t&&t.freq!=null){
      const f=t.freq; const lv=f>2.5?'bad':f>1.8?'warn':'ok';
      signals.push(sig('freq',lv,T('Frequência'),fmtX(f),
        f>2.5? T('Cada pessoa já viu o anúncio mais de duas vezes e meia. Público saturado: troque o criativo ou amplie a segmentação.')
        : f>1.8? T('Começando a repetir para a mesma gente. Vale preparar um criativo novo.')
        : T('O anúncio ainda está encontrando gente nova.')));
    }

    // --- 5. CTR ---
    const ctr=r=>r.imp? r.clicks/r.imp*100 : null;
    const agg=rows=>{ const i=rows.reduce((s,r)=>s+r.imp,0), c=rows.reduce((s,r)=>s+r.clicks,0); return i? c/i*100 : null; };
    const c7=agg(last7), c14=agg(prev7);
    if(c7!=null&&c14!=null&&c14>0){
      const d=(c7-c14)/c14*100; const lv=d<=-20?'bad':d<=-10?'warn':'ok';
      signals.push(sig('ctr',lv,T('CTR'),fmtPct(c7),
        P('Últimos 7 dias contra os 7 anteriores: {0}.',pctSign(d))+' '+
        (d<=-20? T('Queda forte de cliques com o mesmo criativo é o sinal mais claro de desgaste.') : d<=-10? T('Caindo devagar — acompanhe nos próximos dias.') : T('Estável.'))));
    }

    // --- 6. dias sem lead ---
    const dry=days.filter(r=>r.spend>0&&r.leads===0);
    if(days.length>=5&&dry.length){
      const share=dry.length/days.filter(r=>r.spend>0).length*100;
      const lost=dry.reduce((s,r)=>s+r.spend,0);
      const lv=share>=35?'bad':share>=20?'warn':'ok';
      signals.push(sig('dry',lv,P('{0} de {1} dias sem lead',fmtInt(dry.length),fmtInt(days.filter(r=>r.spend>0).length)),fmtMoney0(lost),
        P('{0} gastos em dias que não trouxeram nenhum lead.',fmtMoney0(lost))));
    }

    // --- 7. uso do orçamento ---
    const budget=t&&t.budget!=null?num(t.budget):null;
    const spendDays=days.filter(r=>r.spend>0);
    const perDay=spendDays.length? spentOf(spendDays)/spendDays.length : null;
    if(budget&&perDay){
      const use=perDay/budget*100;
      signals.push(sig('budget', use<80?'warn':'ok', T('Uso do orçamento'), Math.round(use)+'%',
        use<80? P('Gasta {0} por dia de um orçamento de {1}. A campanha não está limitada por verba — aumentar o orçamento não vai trazer mais lead.',fmtMoney0(perDay),fmtMoney0(budget))
              : P('Gasta {0} por dia e o orçamento é {1}: está usando o que tem disponível.',fmtMoney0(perDay),fmtMoney0(budget))));
    }

    // --- 8. custo por lead contra a meta ---
    if(target&&cpl){
      const d=(cpl-target)/target*100;
      const lv=d>30?'bad':d>0?'warn':'ok';
      signals.push(sig('target',lv,T('Custo por lead vs meta'),fmtMoney(cpl),
        d>0? P('{0} acima da meta de {1}.',pctSign(d),fmtMoney(target)) : P('{0} em relação à meta de {1}.',pctSign(d),fmtMoney(target))));
    }

    // --- desperdício: anúncios, estados, posicionamentos ---
    const flat=[].concat(...Object.values(tree.adsBySet||{}));
    const over=(list,getName)=> !cpl? [] : list.filter(x=>x.leads>=3&&x.cpl!=null&&x.cpl>=cpl*1.3)
      .map(x=>({name:getName(x), leads:x.leads, spend:x.spend, cpl:x.cpl, save:Math.max(0,x.spend-x.leads*cpl)}))
      .sort((a,b)=>b.save-a.save);
    const waste={
      ads: over(flat.filter(a=>a.status==='ACTIVE'), a=>a.name),
      states: over(tree.states.map(s=>({name:s.name,leads:s.leads,spend:s.spend,cpl:s.leads?s.spend/s.leads:null})), s=>s.name),
      places: over(pl.map(p=>({name:p.name,leads:p.leads,spend:p.spend,cpl:p.cpl})), p=>p.name)
    };

    // --- 9. dinheiro parado em item caro (entra como sinal, não só como tabela) ---
    const topW=[].concat(waste.ads,waste.states,waste.places).sort((a,b)=>b.save-a.save)[0];
    if(topW&&spent){
      const share=topW.save/spent*100;
      if(share>=5){
        const lv=share>=15?'bad':'warn';
        signals.push(sig('waste',lv,T('Gasto mal distribuído'),fmtMoney0(topW.save),
          P('{0} custa {1} por lead, {2} acima da média da campanha. Isso é {3}% do gasto do período preso no item mais caro.',topW.name,fmtMoney(topW.cpl),pctSign((topW.cpl/cpl-1)*100),Math.round(share))));
      }
    }

    // --- veredito ---
    const bad=signals.filter(s=>s.level==='bad'), warn=signals.filter(s=>s.level==='warn');
    let level='ok', title=T('Campanha saudável'), text=T('Nenhum sinal de alerta no período. Mantenha o que está fazendo e acompanhe o custo por lead.');
    if(bad.length){ level='bad'; title=T('Precisa de ação'); text=bad.length===1?P('Um ponto crítico: {0}.',bad[0].title):P('{0} pontos críticos: {1}.',bad.length,bad.map(s=>s.title).join(', ')); }
    else if(warn.length>=2){ level='warn'; title=T('Atenção'); text=P('{0} sinais para acompanhar: {1}.',warn.length,warn.map(s=>s.title).join(', ')); }
    else if(warn.length===1){ level='warn'; title=T('Atenção'); text=P('Um sinal para acompanhar: {0}.',warn[0].title); }
    if(t&&t.status&&t.status!=='ACTIVE'){ level='off'; title=T('Campanha pausada'); text=T('A análise abaixo é do último período em que ela rodou.'); }

    // --- orçamento: subir ou não ---
    const blockers=[];
    if(inLearning.length||failed.length) blockers.push(T('conjunto ainda em aprendizagem'));
    if(trend&&trend.pct>=5) blockers.push(T('custo por lead subindo'));
    if(target&&cpl&&cpl>target) blockers.push(T('custo por lead acima da meta'));
    if(budget&&perDay&&perDay/budget*100<80) blockers.push(T('não gasta o orçamento atual'));
    if(t&&t.freq!=null&&t.freq>2.5) blockers.push(T('público saturado'));
    const canRaise=!blockers.length&&!!budget;
    const bud={ budget, perDay, canRaise, blockers, next: budget? Math.round(budget*1.2) : null, reassess: addDays(todayISO(),3) };

    // --- plano de ação ---
    if(level==='off') actions.push(T('Reative a campanha ou escolha outra para analisar.'));
    if(failed.length) actions.push(T('Tire os conjuntos da aprendizagem travada: junte conjuntos parecidos ou amplie o público, para chegar a 50 conversões por semana.'));
    if(inLearning.length) actions.push(T('Não mexa em segmentação, criativo nem orçamento acima de 20% enquanto os conjuntos estiverem aprendendo.'));
    if(trend&&trend.pct>=15) actions.push(P('Custo por lead subiu {0} nos últimos dias: prepare uma variação de criativo antes de mexer em verba.',pctSign(trend.pct)));
    if(t&&t.freq!=null&&t.freq>2.5) actions.push(T('Troque o criativo ou amplie a segmentação: a mesma gente está vendo o anúncio repetidas vezes.'));
    if(waste.ads.length) actions.push(P('Pause {0} ({1} por lead, {2} acima da média da campanha) — liberaria cerca de {3} no mesmo período.',waste.ads[0].name,fmtMoney(waste.ads[0].cpl),pctSign((waste.ads[0].cpl/cpl-1)*100),fmtMoney0(waste.ads[0].save)));
    if(waste.states.length>=2) actions.push(P('Considere excluir {0} da segmentação: {1} por lead contra {2} da campanha.',waste.states[0].name,fmtMoney(waste.states[0].cpl),fmtMoney(cpl)));
    if(canRaise) actions.push(P('Dá para subir o orçamento de {0} para {1} (os 20% que a Meta aceita sem reiniciar o aprendizado) e reavaliar em {2}.',fmtMoney0(budget),fmtMoney0(bud.next),fmtDate(bud.reassess)));
    else if(budget) actions.push(P('Não suba o orçamento agora: {0}. Reavalie em {1}.',blockers.join(', '),fmtDate(bud.reassess)));
    if(!actions.length) actions.push(T('Nada a corrigir. Mantenha o orçamento e volte a olhar em três dias.'));

    return {t,days:all,clean:days,spent,leads:lds,cpl,trend,signals,waste,verdict:{level,title,text},budget:bud,actions,target};
  }
  function spentOf(rows){ return rows.reduce((s,r)=>s+r.spend,0); }
  function addDays(iso,n){ const d=new Date(iso+'T12:00:00'); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); }

  const LVL={ok:'good',warn:'warn',bad:'bad',info:'',off:''};
  function renderAn(){
    if(state.mode!=='an') return;
    const body=$('anBody');
    if(!state.anCamp){ body.innerHTML=trHtml('<div class="panel"><p class="empty">Selecione uma campanha.</p></div>'); return; }
    const e=state.err.N||{};
    if(e.totals&&AUTHZ.has(e.totals.code)){ body.innerHTML=trHtml('<div class="panel err"><p class="perr">'+errText(e.totals)+'</p></div>'); return; }
    if(!state.data.N.totals){ body.innerHTML=trHtml('<div class="panel"><p class="empty">Carregando…</p></div>'); return; }
    const a=analyze();
    let h='';

    // veredito
    h+='<div class="vd vd-'+a.verdict.level+'">'+
      '<div class="vdtop"><span class="vdbadge">'+esc(vdWord(a.verdict.level))+'</span><h2>'+esc(a.verdict.title)+'</h2></div>'+
      '<p class="vdtext">'+esc(a.verdict.text)+'</p>'+
      '<div class="vdkpis">'+
        anKpi(T('Gasto'), a.t?fmtMoney0(a.t.spend):'—', P('{0} dias analisados',fmtInt(a.clean.length)))+
        anKpi(T('Leads'), a.t?fmtInt(a.t.leads):'—', a.t&&a.t.reach?P('{0} pessoas alcançadas',fmtInt(a.t.reach)):'')+
        anKpi(T('Custo por lead'), a.cpl!=null?fmtMoney(a.cpl):'—', a.target?P('meta {0}',fmtMoney(a.target)):T('sem meta definida'))+
        anKpi(T('Orçamento diário'), a.budget.budget!=null?fmtMoney0(a.budget.budget):'—', a.budget.perDay?P('gasta {0}/dia',fmtMoney0(a.budget.perDay)):'')+
      '</div></div>';

    // sinais
    h+='<div class="panel"><h3>'+T('Sinais')+' <small>'+T('cada um com o número que o sustenta')+'</small></h3>';
    if(!a.signals.length) h+='<p class="empty">'+T('Dados insuficientes no período para diagnosticar.')+'</p>';
    else h+='<div class="sigs">'+a.signals.map(s=>'<div class="sg sg-'+s.level+'">'+
      '<span class="dotl"></span>'+
      '<div class="sgm"><div class="sgt">'+esc(s.title)+'<b>'+esc(s.value)+'</b></div><p>'+esc(s.note)+'</p></div>'+
      '</div>').join('')+'</div>';
    h+='</div>';

    // orçamento
    h+='<div class="panel"><h3>'+T('Orçamento')+' <small>'+T('subir agora ou esperar')+'</small></h3>';
    if(a.budget.budget==null) h+='<p class="empty">'+T('Esta campanha não tem orçamento diário (pode estar no orçamento por conjunto).')+'</p>';
    else if(a.budget.canRaise) h+='<div class="bx bx-good"><b>'+P('Pode subir: {0} → {1}',fmtMoney0(a.budget.budget),fmtMoney0(a.budget.next))+'</b><p>'+
      P('São os 20% que a Meta aceita sem reiniciar a aprendizagem. Suba e reavalie em {0} — se o custo por lead subir mais de 15%, volte ao valor anterior.',fmtDate(a.budget.reassess))+'</p></div>';
    else h+='<div class="bx bx-warn"><b>'+T('Não suba o orçamento agora')+'</b><p>'+
      P('O que impede: {0}. Reavalie em {1}.',a.budget.blockers.join(', '),fmtDate(a.budget.reassess))+'</p></div>';
    h+='<p class="empty" style="margin-top:8px">'+T('A regra dos 20%: aumentos maiores que isso reiniciam a fase de aprendizagem, e a campanha volta a gastar caro enquanto reaprende.')+'</p>';
    h+='</div>';

    // desperdício
    const anyW=a.waste.ads.length||a.waste.states.length||a.waste.places.length;
    h+='<div class="panel"><h3>'+T('Onde está o desperdício')+' <small>'+T('30% ou mais acima do custo por lead da campanha')+'</small></h3>';
    if(!a.cpl) h+='<p class="empty">'+T('Sem leads no período — não dá para comparar.')+'</p>';
    else if(!anyW) h+='<p class="empty">'+T('Nada está muito acima da média da campanha. O gasto está bem distribuído.')+'</p>';
    else {
      const tbl=(title,list)=> !list.length? '' :
        '<h4 class="wh">'+esc(title)+'</h4><div class="tblwrap"><table class="t"><thead><tr><th>'+T('Item')+'</th><th>'+T('Leads')+'</th><th>'+T('Gasto')+'</th><th>'+T('Custo/lead')+'</th><th>'+T('vs campanha')+'</th><th>'+T('Sobraria')+'</th></tr></thead><tbody>'+
        list.slice(0,5).map(x=>'<tr><td><span class="t" title="'+esc(x.name)+'">'+esc(x.name)+'</span></td><td class="n">'+fmtInt(x.leads)+'</td><td class="n">'+fmtMoney0(x.spend)+'</td><td class="n strong">'+fmtMoney(x.cpl)+'</td><td class="n"><span class="chip bad">'+pctSign((x.cpl/a.cpl-1)*100)+'</span></td><td class="n">'+fmtMoney0(x.save)+'</td></tr>').join('')+
        '</tbody></table></div>';
      h+=tbl(T('Anúncios ativos'),a.waste.ads)+tbl(T('Estados'),a.waste.states)+tbl(T('Posicionamentos'),a.waste.places);
      h+='<p class="empty" style="margin-top:8px">'+T('"Sobraria" é o que teria sido gasto a menos se esse item tivesse custado o mesmo que a média da campanha. É uma estimativa: cortar um item não devolve o dinheiro, redistribui a entrega.')+'</p>';
    }
    h+='</div>';

    // plano de ação
    h+='<div class="panel"><h3>'+T('O que eu faria')+' <small>'+T('na ordem')+'</small></h3>'+
      '<ol class="plan">'+a.actions.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></div>';

    // honestidade
    h+='<p class="empty anfoot">'+T('Esta análise aplica regras fixas aos números da Meta: fase de aprendizagem, tendência, frequência, CTR, distribuição de gasto e a regra dos 20%. Ela não vê o criativo, o texto do anúncio, a página de destino nem a qualidade do lead depois que ele entra no CRM — para isso, a aba CRM · GoHighLevel e o seu olho.')+'</p>';

    body.innerHTML=trHtml(h);
  }
  function vdWord(l){ return l==='bad'?T('Ação'):l==='warn'?T('Atenção'):l==='off'?T('Pausada'):T('OK'); }
  function anKpi(l,v,d){ return '<div class="kpi"><span class="l">'+esc(l)+'</span><span class="v">'+v+'</span>'+(d?'<span class="d">'+esc(d)+'</span>':'')+'</div>'; }

  function subscribeAn(){
    state.subs.N.forEach(u=>{ try{u();}catch(x){} }); state.subs.N=[];
    state.data.N={}; state.err.N={}; state.upd.N=null; renderAn();
    if(!state.mcp || state.mode!=='an' || !state.anCamp) return;
    const ins=anInputs(); if(!ins) return;
    AN_VIEWS.forEach(v=>{
      state.subs.N.push(watch(ins[v], (rows,at)=>{ state.data.N[v]=rows; delete state.err.N[v]; state.upd.N=Math.max(state.upd.N||0,at); renderAn(); updStatusAn(); },
        err=>{ state.err.N[v]=err; if(AUTHZ.has(err&&err.code)) delete state.data.N[v]; renderAn(); updStatusAn(); }));
    });
  }
  function updStatusAn(){
    const errs=Object.values(state.err.N);
    if(errs.length===AN_VIEWS.length){ const c=errs[0].code; if(errs.every(x=>x.code===c)){ bannerAn.hidden=false; bannerAn.className='banner '+(AUTHZ.has(c)?'bad':'warn'); bannerAn.innerHTML=trHtml(errText(errs[0])); stLiveAn.innerHTML='<span class="dot err"></span>'+T('Sem conexão com o Gerenciador'); return; } }
    bannerAn.hidden=true; stLiveAn.innerHTML='<span class="dot live"></span>'+T('Ao vivo · atualização automática a cada 5 min');
    stUpdAn.textContent= state.upd.N? P('Última atualização {0}', I18N.fmtTime(state.upd.N)) : '';
  }
  selAnC.addEventListener('change',()=>{ state.anCamp=state.campaigns.find(c=>c.id===selAnC.value)||null; try{localStorage.setItem('metaAnC',selAnC.value);}catch(x){} subscribeAn(); });
  selAnP.addEventListener('change',()=>{ state.anPeriod=selAnP.value; try{localStorage.setItem('metaAnP',selAnP.value);}catch(x){} subscribeAn(); });
  inAnT.addEventListener('input',()=>{ const v=parseFloat(String(inAnT.value).replace(',','.')); state.anTarget=isNaN(v)||v<=0?null:v; try{localStorage.setItem('metaAnT',inAnT.value);}catch(x){} renderAn(); });
  btnAn.addEventListener('click',()=>{ if(!state.mcp) return; btnAn.disabled=true; refreshAll(); setTimeout(()=>{btnAn.disabled=false;},1500); });
  try{ const sv=localStorage.getItem('metaAnP'); if(sv) selAnP.value=sv; state.anPeriod=selAnP.value;
    const tv=localStorage.getItem('metaAnT'); if(tv){ inAnT.value=tv; const n=parseFloat(String(tv).replace(',','.')); state.anTarget=isNaN(n)||n<=0?null:n; } }catch(x){}

  // ---------- mode switch ----------
  function setMode(m){
    if(state.mode===m) return;
    state.mode=m;
    [['tabCmp','cmp'],['tabAll','all'],['tabAn','an'],['tabCrm','crm']].forEach(([id,k])=>{ const el=$(id); el.classList.toggle('active',m===k); el.setAttribute('aria-selected',m===k); });
    $('viewCmp').hidden=m!=='cmp'; $('viewAll').hidden=m!=='all'; $('viewAn').hidden=m!=='an'; $('viewCrm').hidden=m!=='crm';
    try{ localStorage.setItem('metaMode',m); }catch(e){}
    const kill=k=>{ state.subs[k].forEach(u=>{try{u();}catch(e){}}); state.subs[k]=[]; };
    if(m==='all'){ kill('A'); kill('B'); kill('C'); kill('N'); subscribeO(); }
    else if(m==='crm'){ kill('A'); kill('B'); kill('O'); kill('N'); state.crm={key:null,data:null,err:null,loading:false}; subscribeC(); }
    else if(m==='an'){ kill('A'); kill('B'); kill('O'); kill('C'); subscribeAn(); }
    else { kill('O'); kill('C'); kill('N'); state.crm={key:null,data:null,err:null,loading:false}; subscribe('A'); subscribe('B'); renderCompare(); }
  }
  $('tabCmp').addEventListener('click',()=>setMode('cmp'));
  $('tabAll').addEventListener('click',()=>setMode('all'));
  $('tabAn').addEventListener('click',()=>setMode('an'));
  $('tabCrm').addEventListener('click',()=>setMode('crm'));

  // ---------- campaigns list ----------
  function fillSelect(sel, list, chosenId){
    sel.innerHTML=list.map(c=>'<option value="'+esc(c.id)+'"'+(c.id===chosenId?' selected':'')+'>'+esc(shortName(c.name))+(c.status==='ACTIVE'?' · '+T('ativa'):'')+(c.spend!=null?' · '+fmtMoney0(c.spend):'')+(c.leads?' · '+P('{0} leads',fmtInt(c.leads))+' · '+fmtMoney(c.cpl!=null?c.cpl:c.spend/c.leads)+'/lead':(c.spend?' · '+P('{0} leads','0'):''))+'</option>').join('');
    sel.disabled=false;
  }
  function pickDefaults(list){
    const active=list.filter(c=>c.status==='ACTIVE'&&(c.spend||0)>0); const withSpend=list.filter(c=>(c.spend||0)>0);
    const A=active[0]||withSpend[0]||list[0]; const B=withSpend.find(c=>A&&c.id!==A.id)||list.find(c=>A&&c.id!==A.id)||null;
    return {A,B};
  }
  async function loadCampaigns(){
    setStatus('', 'Carregando lista de campanhas…');
    try{
      const res=await apiCall(baseInput({level:'campaign',date_preset:'maximum',fields:['id','name','effective_status','amount_spent','results','cost_per_result']}));
      const rows=parseRows(res);
      const list=rows.filter(r=>r.id).map(r=>({id:String(r.id),name:r.name||r.id,status:r.effective_status,spend:num(r.amount_spent),leads:leads(r),cpl:cpr(r)})).sort((a,b)=>(b.status==='ACTIVE')-(a.status==='ACTIVE')||(b.id>a.id?1:-1));
      if(!list.length){ showBanner('warn','Nenhuma campanha encontrada na conta.'); return; }
      state.campaigns=list;
      let A=null,B=null; try{ A=list.find(c=>c.id===localStorage.getItem('metaCmpA'))||null; B=list.find(c=>c.id===localStorage.getItem('metaCmpB'))||null; }catch(e){}
      const d=pickDefaults(list); A=A||d.A; B=B||(d.B&&d.B.id!==(A&&A.id)?d.B:list.find(c=>c.id!==A.id)||null);
      state.sides.A=A; state.sides.B=B;
      fillSelect(selA,list,A&&A.id); fillSelect(selB,list,B&&B.id);
      let N=null; try{ N=list.find(c=>c.id===localStorage.getItem('metaAnC'))||null; }catch(x){}
      state.anCamp=N||A; fillSelect(selAnC,list,state.anCamp&&state.anCamp.id);
      if(state.mode==='an') subscribeAn();
      hideBanner(); subscribe('A'); subscribe('B'); renderCompare();
    }catch(e){ showBanner(AUTHZ.has(e&&e.code)?'bad':'warn', errText(e)); setStatus('err','Sem conexão com o Gerenciador');
      if(e&&e.retryable&&!loadCampaigns._retried){ loadCampaigns._retried=true; setTimeout(loadCampaigns, (e.retryAfterMs||4000)+Math.random()*2000); } }
  }

  selA.addEventListener('change',()=>{ state.sides.A=state.campaigns.find(c=>c.id===selA.value)||null; try{localStorage.setItem('metaCmpA',selA.value);}catch(e){} subscribe('A'); renderCompare(); });
  selB.addEventListener('change',()=>{ state.sides.B=state.campaigns.find(c=>c.id===selB.value)||null; try{localStorage.setItem('metaCmpB',selB.value);}catch(e){} subscribe('B'); renderCompare(); });
  selP.addEventListener('change',()=>{ state.period=selP.value; state.crm={key:null,data:null,err:null,loading:false}; subscribe('A'); subscribe('B'); renderCompare(); });
  btn.addEventListener('click', async()=>{ if(!state.mcp) return; btn.disabled=true; try{ state.crm={key:null,data:null,err:null,loading:false}; loadCrm(); refreshAll(); }catch(e){} setTimeout(()=>{btn.disabled=false;},1500); });

  render('A'); render('B');
  (function boot(){
    state.mcp=true;
    let m='cmp'; try{ m=localStorage.getItem('metaMode')||'cmp'; }catch(e){}
    if(m==='all'||m==='crm'||m==='an'){ state.mode='cmp'; setMode(m); }
    loadCampaigns();
  })();
  const sl=$('selLang');
  if(sl){
    sl.innerHTML=LANGS.map(l=>'<option value="'+l.code+'"'+(l.code===I18N.lang?' selected':'')+'>'+l.short+' · '+l.label+'</option>').join('');
    sl.addEventListener('change',()=>{ setLang(sl.value); window.location.reload(); });
  }
  const bl=$('btnLogout');
  if(bl) bl.addEventListener('click', async()=>{ try{ await fetch('/api/login',{method:'DELETE'}); }catch(e){} window.location.href='/login'; });

}
