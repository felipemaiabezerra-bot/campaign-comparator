// Gerado a partir do painel construído no Claude. Lógica de UI em JS puro.
// Textos da interface: lib/i18n.js (português, espanhol, inglês).
import { makeI18n, detectLang, setLang, LANGS } from './i18n';
import { buildAnalysis, rankCreatives, num, leadsOf as leads, cprOf as cpr, placeName, RULES } from './analysis';
const MARKUP = "<div class=\"wrap\">\n<header>\n  <div class=\"eyebrow\">Tower Home Loans \u00b7 Meta Ads \u00b7 Conta Affiliate Marketing</div>\n  <h1>Painel de campanhas</h1>\n  <p class=\"sub\">Os n\u00fameros v\u00eam direto do Gerenciador de An\u00fancios e se atualizam sozinhos a cada 5 minutos enquanto a p\u00e1gina estiver aberta.</p>\n</header>\n\n<div class=\"tabs\" role=\"tablist\">\n  <button type=\"button\" class=\"tab active\" id=\"tabCmp\" role=\"tab\" aria-selected=\"true\">Comparar duas campanhas</button>\n  <button type=\"button\" class=\"tab\" id=\"tabAll\" role=\"tab\" aria-selected=\"false\">Vis\u00e3o geral da conta</button>\n  <button type=\"button\" class=\"tab an\" id=\"tabAn\" role=\"tab\" aria-selected=\"false\">An\u00e1lise da campanha</button>\n  <button type=\"button\" class=\"tab cr\" id=\"tabCr\" role=\"tab\" aria-selected=\"false\">Criativos</button>\n  <button type=\"button\" class=\"tab crm\" id=\"tabCrm\" role=\"tab\" aria-selected=\"false\">CRM \u00b7 GoHighLevel</button>\n  <button type=\"button\" class=\"tab crm ag\" id=\"tabAg\" role=\"tab\" aria-selected=\"false\">Funil por agente</button>\n  <label class=\"langsel\" for=\"selLang\"><span>Idioma</span><select id=\"selLang\" aria-label=\"Idioma\"></select></label>\n  <button type=\"button\" class=\"tab logout\" id=\"btnLogout\">Sair</button>\n</div>\n\n<div id=\"viewCmp\" class=\"view\">\n<div class=\"controls\">\n  <div class=\"ctl\"><label for=\"selA\"><i style=\"background:var(--a)\"></i>Campanha A</label><select id=\"selA\" disabled><option>Carregando campanhas\u2026</option></select></div>\n  <div class=\"ctl\"><label for=\"selB\"><i style=\"background:var(--b)\"></i>Campanha B</label><select id=\"selB\" disabled><option>Carregando campanhas\u2026</option></select></div>\n  <div class=\"ctl\"><label for=\"selP\">Per\u00edodo</label>\n    <select id=\"selP\">\n      <option value=\"maximum\" selected>Desde o in\u00edcio</option>\n      <option value=\"last_7d\">\u00daltimos 7 dias</option>\n      <option value=\"last_14d\">\u00daltimos 14 dias</option>\n      <option value=\"last_30d\">\u00daltimos 30 dias</option>\n      <option value=\"this_month\">Este m\u00eas</option>\n      <option value=\"last_month\">M\u00eas passado</option>\n    </select></div>\n  <div class=\"ctl\"><label>&nbsp;</label><button id=\"btnRefresh\" type=\"button\">Atualizar agora</button></div>\n</div>\n\n<div class=\"status\"><span id=\"stLive\"><span class=\"dot\"></span>Conectando ao Gerenciador\u2026</span><span id=\"stUpd\"></span></div>\n<div class=\"banner\" id=\"banner\" hidden></div>\n\n<div class=\"cmp\">\n  <table>\n    <thead><tr><th>M\u00e9trica</th><th id=\"hA\">A</th><th id=\"hB\">B</th><th>Diferen\u00e7a (B vs A)</th></tr></thead>\n    <tbody id=\"cmpBody\">\n      <tr><td colspan=\"4\" style=\"text-align:left;color:var(--ink-3)\">Aguardando dados\u2026</td></tr>\n    </tbody>\n  </table>\n  <div class=\"hint\">Verde = B melhor que A; vermelho = B pior. Para gasto e volume, a diferen\u00e7a \u00e9 s\u00f3 informativa.</div>\n</div>\n\n<div class=\"cols\">\n  <div class=\"col\" data-side=\"A\" id=\"colA\"></div>\n  <div class=\"col\" data-side=\"B\" id=\"colB\"></div>\n</div>\n</div><!-- /viewCmp -->\n\n<div id=\"viewAll\" class=\"view\" hidden>\n<div class=\"controls all\">\n  <div class=\"ctl\"><label for=\"selPO\">Per\u00edodo</label>\n    <select id=\"selPO\">\n      <option value=\"this_year\" selected>Este ano</option>\n      <option value=\"this_quarter\">Este trimestre</option>\n      <option value=\"last_quarter\">Trimestre passado</option>\n      <option value=\"this_month\">Este m\u00eas</option>\n      <option value=\"last_month\">M\u00eas passado</option>\n      <option value=\"last_30d\">\u00daltimos 30 dias</option>\n      <option value=\"last_90d\">\u00daltimos 90 dias</option>\n      <option value=\"last_year\">Ano passado</option>\n      <option value=\"maximum\">Desde o in\u00edcio</option>\n      <option value=\"custom\">Datas espec\u00edficas\u2026</option>\n    </select></div>\n  <div class=\"ctl range\" id=\"rangeBox\" hidden><label for=\"dtFrom\">De</label><input type=\"date\" id=\"dtFrom\"></div>\n  <div class=\"ctl range\" id=\"rangeBox2\" hidden><label for=\"dtTo\">At\u00e9</label><input type=\"date\" id=\"dtTo\"></div>\n  <div class=\"ctl\"><label>&nbsp;</label><button id=\"btnRefreshO\" type=\"button\">Atualizar agora</button></div>\n</div>\n<div class=\"status\"><span id=\"stLiveO\"><span class=\"dot\"></span>Aguardando\u2026</span><span id=\"stUpdO\"></span></div>\n<div class=\"banner\" id=\"bannerO\" hidden></div>\n<div id=\"allBody\"></div>\n</div><!-- /viewAll -->\n\n<div id=\"viewAn\" class=\"view anview\" hidden>\n<div class=\"controls an\">\n  <div class=\"ctl\"><label for=\"selAnC\">Campanha</label><select id=\"selAnC\" disabled><option>Carregando campanhas\u2026</option></select></div>\n  <div class=\"ctl\"><label for=\"inAnQ\">Buscar</label><input id=\"inAnQ\" type=\"search\" placeholder=\"filtrar pelo nome\"></div>\n  <div class=\"ctl\"><label for=\"selAnP\">Per\u00edodo</label>\n    <select id=\"selAnP\">\n      <option value=\"last_14d\" selected>\u00daltimos 14 dias</option>\n      <option value=\"last_7d\">\u00daltimos 7 dias</option>\n      <option value=\"last_30d\">\u00daltimos 30 dias</option>\n      <option value=\"this_month\">Este m\u00eas</option>\n      <option value=\"last_month\">M\u00eas passado</option>\n      <option value=\"maximum\">Desde o in\u00edcio</option>\n    </select></div>\n  <div class=\"ctl\"><label for=\"inAnT\">Custo por lead alvo</label><input id=\"inAnT\" type=\"number\" min=\"0\" step=\"0.5\" placeholder=\"opcional\"></div>\n  <div class=\"ctl\"><label>&nbsp;</label><button id=\"btnRefreshAn\" type=\"button\">Atualizar agora</button></div>\n</div>\n<div class=\"status\"><span id=\"stLiveAn\"><span class=\"dot\"></span>Aguardando\u2026</span><span id=\"stUpdAn\"></span></div>\n<div class=\"banner\" id=\"bannerAn\" hidden></div>\n<div id=\"anBody\"></div>\n</div><!-- /viewAn -->\n\n<div id=\"viewCr\" class=\"view crview\" hidden>\n<div class=\"controls all\">\n  <div class=\"ctl\"><label for=\"selCrC\">Campanha</label><select id=\"selCrC\"><option value=\"\">Todas as campanhas</option></select></div>\n  <div class=\"ctl\"><label for=\"selPCr\">Per\u00edodo</label>\n    <select id=\"selPCr\">\n      <option value=\"last_14d\" selected>\u00daltimos 14 dias</option>\n      <option value=\"last_7d\">\u00daltimos 7 dias</option>\n      <option value=\"last_30d\">\u00daltimos 30 dias</option>\n      <option value=\"last_90d\">\u00daltimos 90 dias</option>\n      <option value=\"this_month\">Este m\u00eas</option>\n      <option value=\"last_month\">M\u00eas passado</option>\n      <option value=\"maximum\">Desde o in\u00edcio</option>\n      <option value=\"custom\">Datas espec\u00edficas\u2026</option>\n    </select></div>\n  <div class=\"ctl range\" id=\"rangeBoxR\" hidden><label for=\"dtFromR\">De</label><input type=\"date\" id=\"dtFromR\"></div>\n  <div class=\"ctl range\" id=\"rangeBoxR2\" hidden><label for=\"dtToR\">At\u00e9</label><input type=\"date\" id=\"dtToR\"></div>\n  <div class=\"ctl\"><label>&nbsp;</label><button id=\"btnRefreshCr\" type=\"button\">Atualizar agora</button></div>\n</div>\n<div class=\"status\"><span id=\"stLiveCr\"><span class=\"dot\"></span>Aguardando\u2026</span><span id=\"stUpdCr\"></span></div>\n<div class=\"banner\" id=\"bannerCr\" hidden></div>\n<div id=\"crBody\"></div>\n</div><!-- /viewCr -->\n\n<div id=\"viewCrm\" class=\"view crmview\" hidden>\n<div class=\"crmhead\"><span class=\"badge\">CRM</span><div><h2>GoHighLevel</h2><p>O que aconteceu com os leads depois que eles sa\u00edram da Meta: funil, atendentes e receita. Os n\u00fameros desta aba v\u00eam do CRM, n\u00e3o do Gerenciador de An\u00fancios.</p></div></div>\n<div class=\"controls all\">\n  <div class=\"ctl\"><label for=\"selPC\">Per\u00edodo</label>\n    <select id=\"selPC\">\n      <option value=\"last_30d\" selected>\u00daltimos 30 dias</option>\n      <option value=\"last_7d\">\u00daltimos 7 dias</option>\n      <option value=\"last_14d\">\u00daltimos 14 dias</option>\n      <option value=\"this_month\">Este m\u00eas</option>\n      <option value=\"last_month\">M\u00eas passado</option>\n      <option value=\"this_quarter\">Este trimestre</option>\n      <option value=\"last_quarter\">Trimestre passado</option>\n      <option value=\"last_90d\">\u00daltimos 90 dias</option>\n      <option value=\"this_year\">Este ano</option>\n      <option value=\"custom\">Datas espec\u00edficas\u2026</option>\n    </select></div>\n  <div class=\"ctl range\" id=\"rangeBoxC\" hidden><label for=\"dtFromC\">De</label><input type=\"date\" id=\"dtFromC\"></div>\n  <div class=\"ctl range\" id=\"rangeBoxC2\" hidden><label for=\"dtToC\">At\u00e9</label><input type=\"date\" id=\"dtToC\"></div>\n  <div class=\"ctl\"><label>&nbsp;</label><button id=\"btnRefreshC\" type=\"button\">Atualizar agora</button></div>\n</div>\n<div class=\"status\"><span id=\"stLiveC\"><span class=\"dot\"></span>Aguardando\u2026</span><span id=\"stUpdC\"></span></div>\n<div id=\"crmBody\"></div>\n</div><!-- /viewCrm -->\n\n<div id=\"viewAg\" class=\"view crmview\" hidden>\n<div class=\"crmhead\"><span class=\"badge\">CRM</span><div><h2>Funil por agente</h2><p>Para quem os leads do per\u00edodo foram distribu\u00eddos e at\u00e9 onde cada atendente os levou: oportunidade, documentos/pr\u00e9-aprova\u00e7\u00e3o e fechamento. Ao vivo, direto do GoHighLevel. Tempo de liga\u00e7\u00e3o n\u00e3o entra aqui.</p></div></div>\n<div class=\"controls all\">\n  <div class=\"ctl\"><label for=\"selPG\">Per\u00edodo</label>\n    <select id=\"selPG\">\n      <option value=\"last_30d\" selected>\u00daltimos 30 dias</option>\n      <option value=\"last_7d\">\u00daltimos 7 dias</option>\n      <option value=\"last_14d\">\u00daltimos 14 dias</option>\n      <option value=\"this_month\">Este m\u00eas</option>\n      <option value=\"last_month\">M\u00eas passado</option>\n      <option value=\"this_quarter\">Este trimestre</option>\n      <option value=\"last_quarter\">Trimestre passado</option>\n      <option value=\"last_90d\">\u00daltimos 90 dias</option>\n      <option value=\"this_year\">Este ano</option>\n      <option value=\"custom\">Datas espec\u00edficas\u2026</option>\n    </select></div>\n  <div class=\"ctl range\" id=\"rangeBoxG\" hidden><label for=\"dtFromG\">De</label><input type=\"date\" id=\"dtFromG\"></div>\n  <div class=\"ctl range\" id=\"rangeBoxG2\" hidden><label for=\"dtToG\">At\u00e9</label><input type=\"date\" id=\"dtToG\"></div>\n  <div class=\"ctl\"><label for=\"selAgG\">Atendente</label><select id=\"selAgG\"><option value=\"\">Todos os atendentes</option></select></div>\n  <div class=\"ctl\"><label>&nbsp;</label><button id=\"btnRefreshG\" type=\"button\">Atualizar agora</button></div>\n</div>\n<div class=\"status\"><span id=\"stLiveG\"><span class=\"dot\"></span>Aguardando\u2026</span><span id=\"stUpdG\"></span></div>\n<div id=\"agBody\"></div>\n</div><!-- /viewAg -->\n\n<footer>Fonte: Meta Ads Manager (Graph API), conta Affiliate Marketing. Leads = resultados do objetivo da campanha (formul\u00e1rio instant\u00e2neo). Dados do dia atual s\u00e3o parciais. A aba CRM \u00b7 GoHighLevel usa outra fonte de dados (LeadConnector).</footer>\n</div>";

export function mountDashboard(root){
  const I18N = makeI18n(detectLang());
  const T=I18N.T, P=I18N.P, trHtml=I18N.trHtml;
  root.innerHTML = trHtml(MARKUP + '<div id="ldOverlay" class="ld-overlay" hidden></div><aside id="ldDrawer" class="ld-drawer" hidden aria-label="Conferência de leads"><div class="ld-head"><div class="ld-eyebrow">Conferência de leads</div><h2 id="ldTitle"></h2><p id="ldSub" class="ld-sub"></p><button type="button" id="ldClose" class="ld-close" aria-label="Fechar">×</button></div><div class="ld-note" id="ldNote"></div><div class="ld-search"><input id="ldQ" type="search" placeholder="Buscar por nome ou ID do contato"></div><div id="ldList" class="ld-list"></div></aside>'+
    '<div id="wmOverlay" class="ld-overlay" hidden></div><div id="wmBox" class="wm" hidden role="dialog" aria-modal="true"><h3 id="wmTitle"></h3><p id="wmWhat" class="wm-what"></p><p id="wmWarn" class="wm-warn" hidden></p>'+
    '<label class="wm-l">Motivo (opcional)<input id="wmReason" type="text" maxlength="200" placeholder="ex.: custo por lead acima de US$ 15"></label>'+
    '<label class="wm-l">Senha de alteração<input id="wmPass" type="password" autocomplete="off"></label>'+
    '<p id="wmErr" class="wm-err"></p><div class="wm-actions"><button type="button" id="wmCancel" class="tab">Cancelar</button><button type="button" id="wmOk">Confirmar</button></div></div>'+
    '<div id="toast" class="toast" hidden></div>');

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
  function isLeadResult(x){ const r=x&&x.results; const ind=r&&r.indicator; if(!ind) return true; return /lead/i.test(String(ind)); }
  function resultLabel(x){ const r=x&&x.results; const ind=String((r&&r.indicator)||''); if(/leadgen/i.test(ind)) return null; if(/pixel_lead|lead/i.test(ind)) return 'leads do site'; if(/landing_page/i.test(ind)) return 'tráfego'; if(/reach/i.test(ind)) return 'alcance'; if(/link_click/i.test(ind)) return 'cliques'; if(/purchase/i.test(ind)) return 'compras'; if(/messag/i.test(ind)) return 'mensagens'; return ind.replace(/^actions:/,''); }
  function nextCursor(result){ let p=result&&result.payload; if(typeof p==='string'){ try{ p=JSON.parse(p);}catch(e){ return null; } } return (p&&p.pagination&&p.pagination.next_cursor)||(p&&p.next_cursor)||null; }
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

  // ---------- state ----------
  const state={ crm:{key:null,data:null,err:null,loading:false}, calls:{date:null,data:null,err:null,loading:false,probe:null}, mcp:null, mode:'cmp', campaigns:[], period:'maximum', sides:{A:null,B:null}, subs:{A:[],B:[],O:[],C:[],N:[],R:[]}, data:{A:{},B:{},O:{},C:{},N:{},R:{}}, err:{A:{},B:{},O:{},C:{},N:{},R:{}}, upd:{A:null,B:null,O:null,C:null,N:null,R:null}, oPeriod:{date_preset:'this_year'}, cPeriod:{date_preset:'last_30d'}, anCamp:null, anPeriod:'last_14d', anTarget:null };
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
      case 'timeout': return 'A consulta ficou grande demais e passou do tempo. Escolha um período menor ou uma campanha só — e tente de novo.';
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
    const adsBySet={}; ads.forEach(a=>{ let k=a.adset_name||(a.adset&&a.adset.name)||byId[a.adset_id]||''; if(k&&!setList.some(s=>s.name===k)) k=''; (adsBySet[k]=adsBySet[k]||[]).push({id:a.id,name:a.name||a.ad_name||a.id,status:a.effective_status,spend:num(a.amount_spent)||0,leads:leads(a),cpl:cpr(a)}); });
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
  // Agrupa a série diária do CRM (contatos novos e entradas no pipeline) e,
  // acima de 35 pontos, condensa em semanas — igual ao gráfico de custo por dia.
  function pipeBuckets(daily){
    let rows=(daily||[]).map(r=>({d:r.day, pipe:+r.pipeline||0, cont:+r.contacts||0, partial:!!r.partial})).filter(r=>r.d);
    rows.sort((a,b)=>a.d<b.d?-1:1);
    let unit='dia'; const days=rows.length;
    if(rows.length>35){ const w=[]; let cur=null; rows.forEach(r=>{ if(!cur||cur.n>=7){cur={d:r.d,pipe:0,cont:0,n:0};w.push(cur);} cur.pipe+=r.pipe; cur.cont+=r.cont; cur.n++; }); rows=w; unit='semana'; }
    return {rows, unit, days};
  }
  function pipePanel(daily){
    const b=pipeBuckets(daily); const rows=b.rows;
    let h='<div class="panel"><h3>'+P('Novos contatos no pipeline por {0}',T(b.unit))+' <small>'+T('contatos que viraram oportunidade, por dia')+'</small></h3>';
    const totalPipe=rows.reduce((s,r)=>s+r.pipe,0), totalCont=rows.reduce((s,r)=>s+r.cont,0);
    if(!totalPipe&&!totalCont) return h+'<p class="empty">'+T('Sem oportunidades novas no período.')+'</p></div>';
    const maxP=Math.max(1,...rows.map(r=>r.pipe));
    // Por semana, divide pelos dias corridos: a última semana pode estar incompleta.
    const avg=totalPipe/(b.unit==='dia'?b.days:b.days/7);
    const best=totalPipe?rows.reduce((a,r)=>(!a||r.pipe>a.pipe)?r:a,null):null;
    const n=rows.length; const dense=n>16;
    h+='<div class="dsum">'+
      dstat(T('Total do período'), fmtInt(totalPipe), P('{0} contatos novos',fmtInt(totalCont)))+
      dstat(P('Média por {0}',T(b.unit)), one(avg), '')+
      dstat(P('Melhor {0}',T(b.unit)), best?fmtInt(best.pipe):'—', best?fmtDate(best.d):'', 'good')+
      '</div>';
    h+='<div class="chart2" style="--n:'+n+'">';
    h+=rows.map((r,i)=>{ const hgt=r.pipe?Math.max(3,Math.round(r.pipe/maxP*100)):3;
      return '<div class="bar" title="'+esc(fmtDate(r.d))+' · '+P('{0} no pipeline',fmtInt(r.pipe))+' · '+P('{0} contatos',fmtInt(r.cont))+'"><span class="v">'+(!dense&&r.pipe?fmtInt(r.pipe):'')+'</span><div class="f" style="height:'+hgt+'%"></div></div>'; }).join('')+'</div>';
    if(dense) h+='<p class="empty xcap">'+P('{0} {1}, de {2} a {3}. Passe o mouse em cada barra, ou use a tabela abaixo.',n,T(b.unit+'s'),esc(fmtDate(rows[0].d)),esc(fmtDate(rows[n-1].d)))+'</p>';
    const tr=rows.slice().reverse();
    h+='<div class="tblwrap dtbl"><table class="t"><thead><tr><th>'+(b.unit==='dia'?T('Dia'):T('Semana'))+'</th><th>'+T('No pipeline')+'</th><th>'+T('Contatos')+'</th></tr></thead><tbody>'+
      tr.map(r=>'<tr'+(r.partial?' class="today"':'')+'><td>'+esc(fmtDate(r.d))+(r.partial?' <i class="sub">'+T('parcial')+'</i>':'')+'</td><td class="n strong">'+fmtInt(r.pipe)+'</td><td class="n">'+fmtInt(r.cont)+'</td></tr>').join('')+
      '</tbody></table></div>';
    return h+'</div>';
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
    h+=pipePanel(c.daily);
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
    h+='<div class="colhead"><span class="nm" title="'+esc(camp.name)+'">'+esc(shortName(camp.name))+'</span>'+statusTag(t?t.status:camp.status)+
      (t&&t.budget!=null? wBtn({level:'campaign',id:camp.id,name:shortName(camp.name),askBudget:true,current:num(t.budget)}, T('Orçamento')+' '+fmtMoney0(num(t.budget)),'soft') : '')+
      toggleBtn('campaign',{id:camp.id,name:shortName(camp.name),status:t?t.status:camp.status})+'</div>';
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
      const adRows=(list,maxL)=>list.length?'<table class="adt"><thead><tr><th>Anúncio</th><th>Leads</th><th>Gasto</th><th>Custo/lead</th></tr></thead><tbody>'+list.map(a=>{ const tag=a===best?'<span class="tag good">mais barato</span>':a===worst?'<span class="tag warn">mais caro</span>':''; return '<tr'+(a.status&&a.status!=='ACTIVE'?' class="off"':'')+'><td><div class="adn"><span class="t" title="'+esc(a.name)+'">'+esc(a.name)+'</span>'+(a.status&&a.status!=='ACTIVE'?statusTag(a.status):'')+tag+toggleBtn('ad',a)+'</div></td><td><div class="lb"><div class="track"><div class="fill" style="width:'+(a.leads/maxL*100)+'%"></div></div><span class="c">'+fmtInt(a.leads)+'</span></div></td><td class="n">'+fmtMoney0(a.spend)+'</td><td class="n strong">'+(a.cpl!=null?fmtMoney(a.cpl):'—')+'</td></tr>'; }).join('')+'</tbody></table>':'<p class="empty">Sem anúncios com entrega.</p>';
      const maxAdL=Math.max(1,...allAds.map(a=>a.leads));
      h+=tree.sets.map(s=>{ const open=s.status==='ACTIVE'||tree.sets.length===1;
        return '<details class="setcard"'+(open?' open':'')+'><summary><div class="setname"><span class="t" title="'+esc(s.name)+'">'+esc(s.name)+'</span>'+statusTag(s.status)+toggleBtn('adset',s)+'</div><div class="setstats"><div><span class="l">Leads</span><span class="v">'+fmtInt(s.leads)+'</span><span class="s">'+P('{0}% da campanha',Math.round(s.leads/totL*100))+'</span></div><div><span class="l">Gasto</span><span class="v">'+fmtMoney0(s.spend)+'</span></div><div><span class="l">Custo/lead</span><span class="v">'+(s.leads?fmtMoney(s.spend/s.leads):'—')+'</span></div></div></summary>'+adRows(tree.adsBySet[s.name]||[],maxAdL)+'</details>'; }).join('');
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
  const selCrC=$('selCrC'), selPCr=$('selPCr'), dtFromR=$('dtFromR'), dtToR=$('dtToR'), btnCr=$('btnRefreshCr'), bannerCr=$('bannerCr'), stLiveCr=$('stLiveCr'), stUpdCr=$('stUpdCr'), crBody=$('crBody');
  const selAnC=$('selAnC'), inAnQ=$('inAnQ'), selAnP=$('selAnP'), inAnT=$('inAnT'), btnAn=$('btnRefreshAn'), bannerAn=$('bannerAn'), stLiveAn=$('stLiveAn'), stUpdAn=$('stUpdAn');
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
    h+=pipePanel(d.daily);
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
  const leadsUi={camp:'',agent:'',st:'',stage:'',q:'',limit:50};
  function leadsPanel(d, o){
    const all=d.leads||[];
    let h='<div class="panel" id="leadsPanel"><h3>Leads do período <small>quem entrou, de onde veio e com quem está</small></h3>';
    if(!all.length) return h+'<p class="empty">Sem contatos no período.</p></div>';
    const nameBy={}; (o.camps||[]).forEach(c=>{ nameBy[String(c.key)]=c.name; });
    const campName=l=> l.campaignId? (nameBy[l.campaignId]||l.campaignName||('Campanha '+l.campaignId)) : (l.campaignName||'Sem atribuição');
    const camps=[...new Set(all.map(campName))].sort();
    const agents=[...new Set(all.map(l=>l.agent))].sort();
    // Etapa como a coluna mostra: deletado, fechado e perdido viram etapa própria,
    // o resto é a etapa do funil que veio do GHL.
    const SYNTH={'Deletado':1,'Fechado':1,'Perdido':1,'Sem etapa':1};
    const stageLabel=n=>SYNTH[n]?T(n):n;
    const stageOf=l=> l.status==='discarded'?'Deletado':l.status==='won'?'Fechado':l.status==='lost'?'Perdido':(l.stage||'Sem etapa');
    const stCount={}; all.forEach(l=>{ const k=stageOf(l); stCount[k]=(stCount[k]||0)+1; });
    // Ordem do funil quando o GHL mandou; o que não estiver nela vai para o fim.
    const ord=(state.crm&&state.crm.data&&state.crm.data.stageOrder)||[];
    const rank=n=>{ const i=ord.indexOf(n); if(i>=0) return i; return n==='Fechado'?900:n==='Perdido'?901:n==='Deletado'?902:n==='Sem etapa'?903:500; };
    const stages=Object.keys(stCount).sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b));
    // Trocar de período pode fazer a etapa escolhida sumir; sem isso o select
    // mostraria "todas" com o filtro ainda ligado por baixo.
    if(leadsUi.stage&&!stCount[leadsUi.stage]) leadsUi.stage='';
    const q=leadsUi.q.toLowerCase();
    const rows=all.filter(l=>(!leadsUi.camp||campName(l)===leadsUi.camp)&&(!leadsUi.agent||l.agent===leadsUi.agent)&&(!leadsUi.st||(leadsUi.st==='discarded'?l.status==='discarded':leadsUi.st==='active'?l.status!=='discarded':l.status==='won'))&&(!leadsUi.stage||stageOf(l)===leadsUi.stage)&&(!q||String(l.name).toLowerCase().includes(q)));
    h+='<div class="lf"><select id="lfCamp"><option value="">Todas as campanhas</option>'+camps.map(c=>'<option'+(leadsUi.camp===c?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select>'+
      '<select id="lfAgent"><option value="">Todos os atendentes</option>'+agents.map(a=>'<option'+(leadsUi.agent===a?' selected':'')+'>'+esc(a)+'</option>').join('')+'</select>'+
      '<select id="lfSt"><option value="">Todos os status</option><option value="discarded"'+(leadsUi.st==='discarded'?' selected':'')+'>Só deletados</option><option value="active"'+(leadsUi.st==='active'?' selected':'')+'>Sem os deletados</option><option value="won"'+(leadsUi.st==='won'?' selected':'')+'>Só fechados</option></select>'+
      '<select id="lfStage"><option value="">'+T('Todas as etapas')+'</option>'+stages.map(n=>'<option value="'+esc(n)+'"'+(leadsUi.stage===n?' selected':'')+'>'+esc(stageLabel(n))+' ('+fmtInt(stCount[n])+')</option>').join('')+'</select>'+
      '<input id="lfQ" type="search" placeholder="Buscar nome" value="'+esc(leadsUi.q)+'"><span class="empty">'+P('{0} de {1}',fmtInt(rows.length),fmtInt(all.length))+'</span></div>';
    const show=rows.slice(0,leadsUi.limit);
    h+='<div class="tblwrap"><table class="t leads"><thead><tr><th>Data</th><th>Lead</th><th>Campanha</th><th>Atendente</th><th>Etapa</th><th>Valor</th></tr></thead><tbody>'+
      show.map(l=>'<tr><td class="n">'+esc(l.dateAdded?fmtDate(String(l.dateAdded).slice(0,10)):'—')+'</td><td><a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.name)+'</a></td><td><span class="t">'+esc(shortName(campName(l)))+'</span></td><td>'+esc(l.agent)+'</td><td>'+(l.status==='discarded'?'<span class="tag off" title="'+esc(l.discardTag||'')+'">deletado'+(l.discardTag?' · '+esc(l.discardTag):'')+'</span>':l.status==='won'?'<span class="tag good">fechado</span>':l.status==='lost'?'<span class="tag off">perdido</span>':esc(l.stage||'—'))+'</td><td class="n">'+(l.value?fmtMoney0(l.value):'—')+'</td></tr>').join('')+
      '</tbody></table></div>';
    if(rows.length>show.length) h+='<p class="empty" style="margin-top:8px"><button type="button" id="lfMore" class="tab">'+P('Mostrar mais {0}',fmtInt(Math.min(50,rows.length-show.length)))+'</button></p>';
    return h+'</div>';
  }
  crmBody.addEventListener('change',e=>{ if(e.target.id==='lfCamp'){leadsUi.camp=e.target.value;leadsUi.limit=50;renderCrmView();} else if(e.target.id==='lfAgent'){leadsUi.agent=e.target.value;leadsUi.limit=50;renderCrmView();} else if(e.target.id==='lfSt'){leadsUi.st=e.target.value;leadsUi.limit=50;renderCrmView();} else if(e.target.id==='lfStage'){leadsUi.stage=e.target.value;leadsUi.limit=50;renderCrmView();} });
  crmBody.addEventListener('input',e=>{ if(e.target.id==='lfQ'){ leadsUi.q=e.target.value; leadsUi.limit=50; const pos=e.target.selectionStart; renderCrmView(); const el=$('lfQ'); if(el){ el.focus(); try{el.setSelectionRange(pos,pos);}catch(x){} } } });
  crmBody.addEventListener('click',e=>{ if(e.target.id==='lfMore'){ leadsUi.limit+=50; renderCrmView(); } });

  // Relatório de ligações: um dia por vez, estado próprio.
  crmBody.addEventListener('change',e=>{
    if(e.target.id==='cvDate'){ callsUi.date=e.target.value||todayLocalKey(); loadCalls(true); renderCrmView(); }
  });
  crmBody.addEventListener('click',e=>{
    const id=e.target.id;
    if(id==='cvPrev'||id==='cvNext'){
      const cur=state.calls.date||callsUi.date||todayLocalKey();
      const next=shiftKey(cur, id==='cvPrev'?-1:1);
      if(next>todayLocalKey()) return;
      callsUi.date=next; loadCalls(true); renderCrmView();
    } else if(id==='cvToday'){ callsUi.date=todayLocalKey(); loadCalls(true); renderCrmView(); }
    else if(id==='cvReload'){ loadCalls(true); renderCrmView(); }
    else if(id==='cvProbe'){ runProbe(); }
    else if(id==='cvProbeCopy'){
      const txt=JSON.stringify(state.calls.probe,null,2);
      const done=()=>{ e.target.textContent=T('Copiado'); setTimeout(()=>{ e.target.textContent=T('Copiar diagnóstico'); },1500); };
      if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done,()=>{});
      else { const ta=document.createElement('textarea'); ta.value=txt; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy');done();}catch(x){} ta.remove(); }
    }
    else if(id==='cvCopy'){
      const txt=callsCopyText(); if(!txt) return;
      const done=()=>{ e.target.textContent=T('Copiado'); setTimeout(()=>{ e.target.textContent=T('Copiar'); },1500); };
      if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done,()=>{});
      else { const ta=document.createElement('textarea'); ta.value=txt; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy');done();}catch(x){} ta.remove(); }
    }
  });

  // ---------- CRM tab ----------
  function crmCtx(){
    const rows=state.data.C.camps||[];
    const camps=agg(rows, r=>r.id, r=>r.name).filter(c=>c.spend>0.5||c.leads>0).sort((a,b)=>b.spend-a.spend);
    const tot=camps.reduce((t,c)=>({spend:t.spend+c.spend,leads:t.leads+c.leads}),{spend:0,leads:0});
    return {camps, tot};
  }
  function renderCrmView(){
    if(state.mode!=='crm') return;
    crmBody.innerHTML=trHtml(callsPanel()+crmOverview(crmCtx()));
  }

  // ---------- relatório diário de ligações ----------
  //
  // Fonte diferente do resto da aba: as ligações saem da exportação de
  // mensagens do GHL (channel=Call), não da carga de contatos. Por isso tem
  // rota própria, estado próprio e um dia por vez — o dia é a unidade do
  // relatório, e o mesmo motor roda no cron que fecha o dia no WhatsApp.
  const callsUi={date:null, view:'agent'};
  function todayLocalKey(){
    // O relatório é em horário de Massachusetts; o navegador pode estar noutro
    // fuso. Quem manda é o servidor, então aqui só se adivinha o padrão.
    try{ return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()); }
    catch(e){ return new Date().toISOString().slice(0,10); }
  }
  function shiftKey(key,days){
    const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(key||''); if(!m) return key;
    const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3])); d.setUTCDate(d.getUTCDate()+days);
    return d.toISOString().slice(0,10);
  }
  function loadCalls(force){
    const date=callsUi.date||todayLocalKey();
    if(!force && state.calls.date===date && (state.calls.data||state.calls.err||state.calls.loading)) return;
    state.calls={date, data:null, err:null, loading:true, probe:state.calls.probe};
    fetch('/api/ghl/calls?date='+encodeURIComponent(date))
      .then(r=>r.json())
      .then(j=>{ if(state.calls.date!==date) return;
        if(j.error) state.calls.err=j.error; else state.calls.data=j.payload;
        state.calls.loading=false; renderCrmView(); })
      .catch(e=>{ if(state.calls.date!==date) return;
        state.calls.err={code:'network',message:String(e&&e.message||e)}; state.calls.loading=false; renderCrmView(); });
  }
  function runProbe(){
    state.calls.probe={loading:true}; renderCrmView();
    fetch('/api/ghl/calls?probe=1')
      .then(r=>r.json())
      .then(j=>{ state.calls.probe=j.error?{error:j.error}:j.payload; renderCrmView(); })
      .catch(e=>{ state.calls.probe={error:{code:'network',message:String(e&&e.message||e)}}; renderCrmView(); });
  }
  function hh(h){ return String(h).padStart(2,'0')+'h'; }
  function one(n){ return n==null?'—':Number(n).toLocaleString(I18N.locale||'pt-BR',{maximumFractionDigits:1}); }
  function pctOne(n){ return n==null?'—':one(n*100)+'%'; }
  function callSigText(s){
    const a=s.args||{};
    switch(s.key){
      case 'no_calls': return a.weekend?T('Nenhuma ligação — fim de semana.'):T('Nenhuma ligação no dia.');
      case 'no_duration': return P('{0} de {1} ligações vieram sem duração: não dá para separar conversa de tentativa.',fmtInt(s.value),fmtInt(a.of));
      case 'talk_rate': return a.delta>=0
        ? P('Taxa de conversa {0}% — {1} p.p. acima da referência do ano.',one(s.value),one(Math.abs(a.delta)))
        : P('Taxa de conversa {0}% — {1} p.p. abaixo da referência do ano.',one(s.value),one(Math.abs(a.delta)));
      case 'short_share': return P('{0}% das ligações duraram 10 segundos ou menos ({1}).',fmtInt(s.value),fmtInt(a.count));
      case 'volume_low': return P('Só {0} ligações: {1}% de um dia típico ({2}).',fmtInt(s.value),fmtInt(a.ratio),fmtInt(a.ref));
      case 'over_attempts': return P('{0} contatos passaram de {1} tentativas ({2} ligações).',fmtInt(s.value),fmtInt(a.max),fmtInt(a.calls));
      case 'off_hours': return P('{0} ligações fora da janela de {1} às {2}.',fmtInt(s.value),hh(a.start),hh(a.end));
      case 'weekend': return P('{0} ligações em fim de semana.',fmtInt(s.value));
      case 'peak_idle': return P('{0} converte {1}% mas levou só {2}% das discagens.',hh(s.value),fmtInt(a.rate),fmtInt(a.share));
      case 'agent_gap': return P('{0} converte {1}% e {2} converte {3}%.',esc(a.top),fmtInt(a.topRate),esc(a.bottom),fmtInt(a.bottomRate));
      case 'core_window_low': return P('Só {0}% das ligações entre {1} e {2}.',fmtInt(s.value),hh(a.start),hh(a.end));
      default: return s.key;
    }
  }
  function callsErrText(e){
    switch(e&&e.code){
      case 'ghl_not_configured': return T('GoHighLevel não está configurado no servidor.');
      case 'ghl_unauthorized': return T('O token do GoHighLevel não tem permissão de leitura em conversas. No GHL, em Private Integrations, marque os escopos de Conversations e gere o token de novo.');
      case 'ghl_calls_unsupported': return T('A exportação de mensagens do GoHighLevel não respondeu. Use "Verificar acesso" para ver o detalhe.');
      case 'ghl_rate_limited': return T('Limite de chamadas do GoHighLevel atingido. Tente de novo em um minuto.');
      default: return (e&&e.message)||T('Falha ao consultar as ligações.');
    }
  }
  function probeBox(){
    const p=state.calls.probe; if(!p) return '';
    let h='<div class="cvprobe">';
    if(p.loading) h+='<p class="empty">'+T('Verificando o acesso às ligações…')+'</p>';
    else if(p.error) h+='<p class="perr">'+esc(p.error.message||p.error.code)+'</p>';
    else {
      h+='<p'+(p.ok?'':' class="perr"')+'><b>'+(p.ok?T('O painel alcança as ligações.'):T('O painel não alcançou as ligações.'))+'</b></p>';
      if(p.ok) h+='<p class="empty">'+P('Dia conferido: {0} · {1} ligações · versão {2} · datas em {3} · {4} páginas',esc(p.dateKey),fmtInt(p.callsInDay),esc(p.version),esc(p.dateFormat),fmtInt(p.pages))+'</p>'+
        '<p class="empty">'+P('Com duração: {0} · com atendente: {1} · atendentes com nome: {2} de {3}',esc(p.fields.callDuration),esc(p.fields.userId),fmtInt(p.agents.resolved),fmtInt(p.agents.distinct))+'</p>';
      if(p.hint) h+='<p class="empty">'+esc(p.hint)+'</p>';
      // Forma real do que a API devolveu: só nomes de campo e contagens.
      if(p.shape){
        h+='<p class="empty">'+P('Campos em meta ({0}): {1}',esc(p.shape.metaTipo),esc((p.shape.metaCampos||[]).join(', ')||'nenhum'))+'</p>'+
           '<p class="empty">'+P('Duração por caminho: {0}',esc(p.shape.duracaoPorCaminho))+'</p>';
      }
      if(p.detalheDeUmaMensagem){
        const d=p.detalheDeUmaMensagem;
        h+='<p class="empty">'+(d.respondeu
          ? P('Rota de uma mensagem: responde, campos em meta: {0} — {1}',esc((d.metaCampos||[]).join(', ')||'nenhum'),d.temDuracao?T('tem duração'):T('sem duração'))
          : P('Rota de uma mensagem: {0}',esc(d.erro||'')))+'</p>';
      }
      h+='<p class="empty"><button type="button" id="cvProbeCopy">'+T('Copiar diagnóstico')+'</button></p>';
    }
    return h+'</div>';
  }
  function callsPanel(){
    const date=state.calls.date||callsUi.date||todayLocalKey();
    const today=todayLocalKey();
    let h='<div class="panel cvpanel"><h3>Ligações do dia <small>fechado todo dia e enviado no WhatsApp</small></h3>';
    h+='<div class="cvbar">'+
      '<button type="button" id="cvPrev" title="Dia anterior">◀</button>'+
      '<input type="date" id="cvDate" value="'+esc(date)+'" max="'+esc(today)+'">'+
      '<button type="button" id="cvNext" title="Dia seguinte"'+(date>=today?' disabled':'')+'>▶</button>'+
      '<button type="button" id="cvToday"'+(date===today?' disabled':'')+'>'+T('Hoje')+'</button>'+
      '<button type="button" id="cvReload">'+T('Atualizar')+'</button>'+
      '<button type="button" id="cvCopy">'+T('Copiar')+'</button>'+
      '<button type="button" id="cvProbe">'+T('Verificar acesso')+'</button>'+
      '</div>';
    h+=probeBox();
    if(state.calls.err){ return h+'<p class="perr">'+callsErrText(state.calls.err)+'</p></div>'; }
    if(state.calls.loading||!state.calls.data){ return h+'<p class="empty">'+T('Montando o relatório do dia…')+'</p></div>'; }
    const r=state.calls.data, t=r.totals;
    if(r.partial) h+='<p class="empty">'+T('Dia em andamento: os números ainda vão mudar. O relatório fechado é o do dia anterior.')+'</p>';
    if(r.truncated) h+='<p class="perr">'+T('A consulta não terminou de paginar. Os números abaixo são um piso, não o total do dia.')+'</p>';
    if(!t.calls){ return h+'<p class="empty">'+(r.weekend?T('Nenhuma ligação — fim de semana.'):T('Nenhuma ligação registrada neste dia.'))+'</p></div>'; }
    h+='<div class="crmk">'+
      crmKpi('Ligações', fmtInt(t.calls), P('{0} contatos · {1} por contato',fmtInt(t.contacts),one(t.callsPerContact)))+
      crmKpi('Conversas', r.hasDuration?fmtInt(t.talks):'—', r.hasDuration?P('{0} de 1 minuto ou mais',pctOne(t.talkRate)):T('sem duração nesta carga'))+
      crmKpi('Horas ao telefone', r.hasDuration?one(t.talkHours)+' h':'—', r.hasDuration&&t.avgTalkSec?P('{0} min por conversa',one(t.avgTalkSec/60)):'')+
      crmKpi('Referência do ano', one(r.rules.talkRateRef*100)+'%', T('taxa de conversa de outubro'))+
      '</div>';
    const notable=(r.signals||[]).filter(s=>s.level!=='ok');
    if(notable.length){
      h+='<ul class="cvsig">'+notable.map(s=>'<li class="'+s.level+'">'+callSigText(s)+'</li>').join('')+'</ul>';
    }
    // Atendentes
    const named=(r.byAgent||[]).filter(a=>a.userId);
    if(named.length){
      h+='<table class="cvtab"><thead><tr><th>Atendente</th><th>Ligações</th><th>Conversas</th><th>Taxa</th><th>Horas</th><th>Contatos</th></tr></thead><tbody>'+
        named.map(a=>'<tr><td>'+esc(a.name||a.userId)+'</td><td>'+fmtInt(a.calls)+'</td><td>'+(r.hasDuration?fmtInt(a.talks):'—')+'</td><td>'+(r.hasDuration?pctOne(a.talkRate):'—')+'</td><td>'+one(a.talkHours)+'</td><td>'+fmtInt(a.contacts)+'</td></tr>').join('')+
        '</tbody></table>';
      const none=(r.byAgent||[]).find(a=>!a.userId);
      if(none) h+='<p class="empty">'+P('{0} ligações sem atendente identificado.',fmtInt(none.calls))+'</p>';
    } else {
      h+='<p class="empty">'+T('Nenhuma ligação trouxe atendente identificado nesta carga.')+'</p>';
    }
    // Horas
    const hours=(r.byHour||[]);
    if(hours.length){
      const max=Math.max.apply(null,hours.map(x=>x.calls));
      h+='<div class="cvhrs">'+hours.map(x=>
        '<div class="cvhr" title="'+esc(hh(x.hour)+' · '+fmtInt(x.calls)+' ligações'+(r.hasDuration?' · '+pctOne(x.talkRate):''))+'">'+
        '<span class="bar" style="height:'+Math.max(4,Math.round(x.calls/max*100))+'%"></span>'+
        '<span class="hl">'+String(x.hour).padStart(2,'0')+'</span></div>').join('')+'</div>'+
        '<p class="hint">'+T('Ligações por hora, no horário de Massachusetts. Passe o mouse para ver a taxa de conversa da hora.')+'</p>';
    }
    if(r.attempts&&r.attempts.overContacts){
      h+='<p class="empty">'+P('{0} contatos receberam mais de {1} ligações no dia — a partir daí o retorno cai, e o caminho é WhatsApp ou SMS.',fmtInt(r.attempts.overContacts),fmtInt(r.attempts.maxAttempts))+'</p>';
    }
    if(r.source) h+='<p class="hint">'+P('Fonte: exportação de mensagens do GoHighLevel, canal Call (versão {0}). A API do GHL não tem rota de ligações; este relatório é montado a partir das mensagens.',esc(r.source.version))+'</p>';
    return h+'</div>';
  }
  function callsCopyText(){
    const r=state.calls.data; if(!r) return '';
    const t=r.totals, L=[];
    L.push('Ligações · '+(r.date||'')+(r.partial?' (dia em andamento)':''));
    L.push(fmtInt(t.calls)+' ligações · '+fmtInt(t.contacts)+' contatos');
    if(r.hasDuration) L.push(fmtInt(t.talks)+' conversas ('+pctOne(t.talkRate)+') · '+one(t.talkHours)+' h ao telefone');
    (r.byAgent||[]).filter(a=>a.userId).forEach(a=>{
      L.push('• '+(a.name||a.userId)+': '+fmtInt(a.calls)+' lig., '+fmtInt(a.talks)+' conversas'+(r.hasDuration?' ('+pctOne(a.talkRate)+')':''));
    });
    (r.signals||[]).filter(s=>s.level!=='ok').forEach(s=>L.push('• '+String(callSigText(s)).replace(/<[^>]*>/g,'')));
    if(r.truncated) L.push('(a consulta não terminou de paginar: os números são um piso)');
    return L.join('\n');
  }
  function cInputs(){
    return { camps: baseInput(Object.assign({level:'campaign'}, state.cPeriod, {fields:['id','name','effective_status','amount_spent','impressions','clicks','results','cost_per_result']})) };
  }
  function subscribeC(){
    state.subs.C.forEach(u=>{ try{u();}catch(e){} }); state.subs.C=[];
    state.data.C={}; state.err.C={}; state.upd.C=null; renderCrmView();
    // As ligações não dependem da Graph API: se a Meta estiver fora, o
    // relatório do dia ainda tem de abrir.
    if(state.mode==='crm') loadCalls();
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
  // As regras vivem em lib/analysis.js, compartilhadas com o resumo do WhatsApp.
  // Aqui só vestimos os códigos com texto no idioma escolhido.
  const AN_VIEWS=['totals','daily','adsets','ads','places','demo','learn'];
  function anInputs(){
    const camp=state.anCamp; if(!camp) return null;
    const ins=inputsFor(camp.id, state.anPeriod);
    ins.learn=baseInput({level:'adset',filtering:[{field:'campaign.id',operator:'IN',value:[camp.id]}],date_preset:state.anPeriod,
      fields:['id','name','effective_status','amount_spent','results','cost_per_result','learning_stage_info']});
    return ins;
  }
  function analyze(){
    const d=state.data.N||{};
    return buildAnalysis({totals:d.totals||[],daily:d.daily||[],adsets:d.adsets||[],ads:d.ads||[],places:d.places||[],learn:d.learn||[]},
      {target:state.anTarget});
  }

  // ---- códigos → texto ----
  function blockerText(c){
    return c==='learning'?T('conjunto ainda em aprendizagem')
      : c==='trend'?T('custo por lead subindo')
      : c==='target'?T('custo por lead acima da meta')
      : c==='underspend'?T('não gasta o orçamento atual')
      : c==='frequency'?T('público saturado') : c;
  }
  function sigText(s){
    const a=s.args||{};
    switch(s.key){
      case 'learn': return {title:T('Fase de aprendizagem'),
        value: s.value==='stuck'?T('travada'):s.value==='learning'?T('em andamento'):T('concluída'),
        note: s.value==='stuck'? P('{0} não junta 50 conversões em 7 dias e a Meta parou de otimizar. Isso encarece o lead. Amplie o público, junte conjuntos ou aumente o orçamento do conjunto.',(a.sets||[]).join(', '))
            : s.value==='learning'? P('{0} ainda está aprendendo. Não mexa em segmentação, criativo, formulário nem em orçamento acima de 20% — qualquer uma dessas coisas reinicia a contagem.',(a.sets||[]).join(', '))
            : T('Os conjuntos ativos já saíram do aprendizado. A entrega está estável e dá para escalar com cuidado.')};
      case 'vol': return {title:T('Leads por semana'), value:fmtInt(s.value),
        note: s.level==='ok'? T('Acima das 50 conversões por semana que a Meta pede para manter a otimização afiada.')
            : P('A Meta pede 50 conversões por semana por conjunto para otimizar bem. Faltam {0}.',fmtInt(a.missing))};
      case 'trend': return {title:T('Tendência do custo por lead'), value:pctSign(s.value),
        note: P('Últimos {0} dias com lead a {1}, contra {2} nos {0} anteriores.',a.k,fmtMoney(a.after),fmtMoney(a.before))+' '+
          (s.level==='bad'? T('Subida dessa ordem costuma ser desgaste de criativo ou concorrência no leilão.')
           : s.value<=-5? T('Está barateando — bom momento para escalar.') : T('Variação dentro do normal.'))};
      case 'freq': return {title:T('Frequência'), value:fmtX(s.value),
        note: s.level==='bad'? T('Cada pessoa já viu o anúncio mais de duas vezes e meia. Público saturado: troque o criativo ou amplie a segmentação.')
            : s.level==='warn'? T('Começando a repetir para a mesma gente. Vale preparar um criativo novo.')
            : T('O anúncio ainda está encontrando gente nova.')};
      case 'ctr': return {title:T('CTR'), value:fmtPct(s.value),
        note: P('Últimos 7 dias contra os 7 anteriores: {0}.',pctSign(a.delta))+' '+
          (s.level==='bad'? T('Queda forte de cliques com o mesmo criativo é o sinal mais claro de desgaste.')
           : s.level==='warn'? T('Caindo devagar — acompanhe nos próximos dias.') : T('Estável.'))};
      case 'dry': return {title:P('{0} de {1} dias sem lead',fmtInt(a.count),fmtInt(a.total)), value:fmtMoney0(s.value),
        note:P('{0} gastos em dias que não trouxeram nenhum lead.',fmtMoney0(s.value))};
      case 'budget': return {title:T('Uso do orçamento'), value:Math.round(s.value)+'%',
        note: s.level==='warn'? P('Gasta {0} por dia de um orçamento de {1}. A campanha não está limitada por verba — aumentar o orçamento não vai trazer mais lead.',fmtMoney0(a.perDay),fmtMoney0(a.budget))
            : P('Gasta {0} por dia e o orçamento é {1}: está usando o que tem disponível.',fmtMoney0(a.perDay),fmtMoney0(a.budget))};
      case 'target': return {title:T('Custo por lead vs meta'), value:fmtMoney(s.value),
        note: a.delta>0? P('{0} acima da meta de {1}.',pctSign(a.delta),fmtMoney(a.target)) : P('{0} em relação à meta de {1}.',pctSign(a.delta),fmtMoney(a.target))};
      case 'waste': return {title:T('Gasto mal distribuído'), value:fmtMoney0(s.value),
        note:P('{0} custa {1} por lead, {2} acima da média da campanha. Isso é {3}% do gasto do período preso no item mais caro.',a.item.name,fmtMoney(a.item.cpl),pctSign(a.item.over),Math.round(a.share))};
      default: return {title:s.key, value:String(s.value), note:''};
    }
  }
  function titlesOf(a,keys){ return keys.map(k=>sigText(a.signals.find(s=>s.key===k)).title).join(', '); }
  function vdText(a){
    if(a.verdict.level==='off') return {title:T('Campanha pausada'), text:T('A análise abaixo é do último período em que ela rodou.')};
    if(a.verdict.level==='bad') return {title:T('Precisa de ação'),
      text: a.verdict.bad.length===1? P('Um ponto crítico: {0}.',titlesOf(a,a.verdict.bad)) : P('{0} pontos críticos: {1}.',a.verdict.bad.length,titlesOf(a,a.verdict.bad))};
    if(a.verdict.level==='warn') return {title:T('Atenção'),
      text: a.verdict.warn.length===1? P('Um sinal para acompanhar: {0}.',titlesOf(a,a.verdict.warn)) : P('{0} sinais para acompanhar: {1}.',a.verdict.warn.length,titlesOf(a,a.verdict.warn))};
    return {title:T('Campanha saudável'), text:T('Nenhum sinal de alerta no período. Mantenha o que está fazendo e acompanhe o custo por lead.')};
  }
  function actText(x,a){
    switch(x.code){
      case 'reactivate': return T('Reative a campanha ou escolha outra para analisar.');
      case 'unstick': return T('Tire os conjuntos da aprendizagem travada: junte conjuntos parecidos ou amplie o público, para chegar a 50 conversões por semana.');
      case 'dont_touch': return T('Não mexa em segmentação, criativo nem orçamento acima de 20% enquanto os conjuntos estiverem aprendendo.');
      case 'new_creative_trend': return P('Custo por lead subiu {0} nos últimos dias: prepare uma variação de criativo antes de mexer em verba.',pctSign(x.pct));
      case 'new_creative_freq': return T('Troque o criativo ou amplie a segmentação: a mesma gente está vendo o anúncio repetidas vezes.');
      case 'pause_ad': return P('Pause {0} ({1} por lead, {2} acima da média da campanha) — liberaria cerca de {3} no mesmo período.',x.item.name,fmtMoney(x.item.cpl),pctSign(x.item.over),fmtMoney0(x.item.save));
      case 'exclude_state': return P('Considere excluir {0} da segmentação: {1} por lead contra {2} da campanha.',x.item.name,fmtMoney(x.item.cpl),fmtMoney(x.cpl));
      case 'raise_budget': return P('Dá para subir o orçamento de {0} para {1} (os 20% que a Meta aceita sem reiniciar o aprendizado) e reavaliar em {2}.',fmtMoney0(x.from),fmtMoney0(x.to),fmtDate(x.on));
      case 'hold_budget': return P('Não suba o orçamento agora: {0}. Reavalie em {1}.',x.blockers.map(blockerText).join(', '),fmtDate(x.on));
      default: return T('Nada a corrigir. Mantenha o orçamento e volte a olhar em três dias.');
    }
  }

  function renderAn(){
    if(state.mode!=='an') return;
    const body=$('anBody');
    if(!state.anCamp){ body.innerHTML=trHtml('<div class="panel"><p class="empty">Selecione uma campanha.</p></div>'); return; }
    const e=state.err.N||{};
    if(e.totals&&AUTHZ.has(e.totals.code)){ body.innerHTML=trHtml('<div class="panel err"><p class="perr">'+errText(e.totals)+'</p></div>'); return; }
    if(!state.data.N.totals){ body.innerHTML=trHtml('<div class="panel"><p class="empty">Carregando…</p></div>'); return; }
    const a=analyze(); anLast=a; const vd=vdText(a); const t=a.totals;
    let h='';

    h+='<div class="vd vd-'+a.verdict.level+'">'+
      '<div class="vdtop"><span class="vdbadge">'+esc(vdWord(a.verdict.level))+'</span><h2>'+esc(vd.title)+'</h2>'+
      '<button type="button" id="anCopy" class="tab copy">'+T('Copiar')+'</button></div>'+
      '<p class="vdtext">'+esc(vd.text)+'</p>'+
      '<div class="vdkpis">'+
        anKpi(T('Gasto'), t?fmtMoney0(t.spend):'—', P('{0} dias analisados',fmtInt(a.clean.length)))+
        anKpi(T('Leads'), t?fmtInt(t.leads):'—', t&&t.reach?P('{0} pessoas alcançadas',fmtInt(t.reach)):'')+
        anKpi(T('Custo por lead'), a.cpl!=null?fmtMoney(a.cpl):'—', a.target?P('meta {0}',fmtMoney(a.target)):T('sem meta definida'))+
        anKpi(T('Orçamento diário'), a.budget.budget!=null?fmtMoney0(a.budget.budget):'—', a.budget.perDay?P('gasta {0}/dia',fmtMoney0(a.budget.perDay)):'')+
      '</div></div>';

    h+='<div class="panel"><h3>'+T('Sinais')+' <small>'+T('cada um com o número que o sustenta')+'</small></h3>';
    if(!a.signals.length) h+='<p class="empty">'+T('Dados insuficientes no período para diagnosticar.')+'</p>';
    else h+='<div class="sigs">'+a.signals.map(s=>{ const x=sigText(s);
      return '<div class="sg sg-'+s.level+'"><span class="dotl"></span><div class="sgm"><div class="sgt">'+esc(x.title)+'<b>'+esc(x.value)+'</b></div><p>'+esc(x.note)+'</p></div></div>'; }).join('')+'</div>';
    h+='</div>';

    h+='<div class="panel"><h3>'+T('Orçamento')+' <small>'+T('subir agora ou esperar')+'</small></h3>';
    if(a.budget.budget==null) h+='<p class="empty">'+T('Esta campanha não tem orçamento diário (pode estar no orçamento por conjunto).')+'</p>';
    else if(a.budget.canRaise) h+='<div class="bx bx-good"><b>'+P('Pode subir: {0} → {1}',fmtMoney0(a.budget.budget),fmtMoney0(a.budget.next))+'</b><p>'+
      P('São os 20% que a Meta aceita sem reiniciar a aprendizagem. Suba e reavalie em {0} — se o custo por lead subir mais de 15%, volte ao valor anterior.',fmtDate(a.budget.reassess))+'</p></div>';
    else h+='<div class="bx bx-warn"><b>'+T('Não suba o orçamento agora')+'</b><p>'+
      P('O que impede: {0}. Reavalie em {1}.',a.budget.blockers.map(blockerText).join(', '),fmtDate(a.budget.reassess))+'</p></div>';
    h+='<p class="empty" style="margin-top:8px">'+T('A regra dos 20%: aumentos maiores que isso reiniciam a fase de aprendizagem, e a campanha volta a gastar caro enquanto reaprende.')+'</p></div>';

    const anyW=a.waste.ads.length||a.waste.states.length||a.waste.places.length;
    h+='<div class="panel"><h3>'+T('Onde está o desperdício')+' <small>'+T('30% ou mais acima do custo por lead da campanha')+'</small></h3>';
    if(!a.cpl) h+='<p class="empty">'+T('Sem leads no período — não dá para comparar.')+'</p>';
    else if(!anyW) h+='<p class="empty">'+T('Nada está muito acima da média da campanha. O gasto está bem distribuído.')+'</p>';
    else{
      const tbl=(title,list)=> !list.length? '' :
        '<h4 class="wh">'+esc(title)+'</h4><div class="tblwrap"><table class="t"><thead><tr><th>'+T('Item')+'</th><th>'+T('Leads')+'</th><th>'+T('Gasto')+'</th><th>'+T('Custo/lead')+'</th><th>'+T('vs campanha')+'</th><th>'+T('Sobraria')+'</th></tr></thead><tbody>'+
        list.slice(0,5).map(x=>'<tr><td><span class="t" title="'+esc(x.name)+'">'+esc(x.name)+'</span></td><td class="n">'+fmtInt(x.leads)+'</td><td class="n">'+fmtMoney0(x.spend)+'</td><td class="n strong">'+fmtMoney(x.cpl)+'</td><td class="n"><span class="chip bad">'+pctSign(x.over)+'</span></td><td class="n">'+fmtMoney0(x.save)+'</td></tr>').join('')+
        '</tbody></table></div>';
      h+=tbl(T('Anúncios ativos'),a.waste.ads)+tbl(T('Estados'),a.waste.states)+tbl(T('Posicionamentos'),a.waste.places);
      h+='<p class="empty" style="margin-top:8px">'+T('"Sobraria" é o que teria sido gasto a menos se esse item tivesse custado o mesmo que a média da campanha. É uma estimativa: cortar um item não devolve o dinheiro, redistribui a entrega.')+'</p>';
    }
    h+='</div>';

    h+='<div class="panel"><h3>'+T('O que eu faria')+' <small>'+T('na ordem')+'</small></h3>'+
      '<ol class="plan">'+a.actions.map(x=>'<li>'+esc(actText(x,a))+actBtn(x,a)+'</li>').join('')+'</ol></div>';
    h+='<div class="panel"><h3>'+T('Alterações feitas pelo painel')+' <small>'+T('registro desta instância')+'</small></h3><div id="chgList"></div></div>';

    // resumo no WhatsApp
    h+='<details class="panel alpanel" id="alBox"><summary><h3 style="display:inline-flex">'+T('Resumo no WhatsApp')+' <small>'+T('o que chega no seu celular todo dia')+'</small></h3></summary>'+
      '<p class="empty">'+T('Uma vez por dia o servidor roda esta mesma análise nas campanhas ativas e manda um resumo curto. Aqui você confere antes.')+'</p>'+
      '<div class="alrow"><button type="button" id="alPreview" class="tab">'+T('Ver o que seria enviado')+'</button>'+
      '<button type="button" id="alSend" class="tab">'+T('Enviar teste agora')+'</button>'+
      '<span class="empty" id="alSt"></span></div>'+
      '<pre class="alprev" id="alPrev" hidden></pre></details>';

    h+='<p class="empty anfoot">'+T('Esta análise aplica regras fixas aos números da Meta: fase de aprendizagem, tendência, frequência, CTR, distribuição de gasto e a regra dos 20%. Ela não vê o criativo, o texto do anúncio, a página de destino nem a qualidade do lead depois que ele entra no CRM — para isso, a aba CRM · GoHighLevel e o seu olho.')+'</p>';

    body.innerHTML=trHtml(h);
    renderChanges();
  }
  let anLast=null;
  function actBtn(x,a){
    const camp=state.anCamp; if(!camp) return '';
    if(x.code==='pause_ad'&&x.item&&x.item.id) return ' '+wBtn({level:'ad',id:x.item.id,name:x.item.name,status:'PAUSED'},T('Pausar agora'));
    if(x.code==='raise_budget'&&x.to) return ' '+wBtn({level:'campaign',id:camp.id,name:shortName(camp.name),daily_budget:x.to,current:x.from},P('Subir para {0}',fmtMoney0(x.to)),'go');
    if(x.code==='reactivate') return ' '+wBtn({level:'campaign',id:camp.id,name:shortName(camp.name),status:'ACTIVE'},T('Ativar'),'go');
    return '';
  }
  function vdWord(l){ return l==='bad'?T('Ação'):l==='warn'?T('Atenção'):l==='off'?T('Pausada'):T('OK'); }
  function anKpi(l,v,d){ return '<div class="kpi"><span class="l">'+esc(l)+'</span><span class="v">'+v+'</span>'+(d?'<span class="d">'+esc(d)+'</span>':'')+'</div>'; }

  // Texto pronto para colar no WhatsApp.
  function anPlainText(){
    const a=anLast; if(!a) return '';
    const vd=vdText(a); const camp=state.anCamp?shortName(state.anCamp.name):'';
    const L=[];
    L.push('*'+camp+'* — '+vd.title.toUpperCase());
    L.push(vd.text);
    L.push('');
    L.push(T('Gasto')+': '+(a.totals?fmtMoney0(a.totals.spend):'—')+' · '+T('Leads')+': '+(a.totals?fmtInt(a.totals.leads):'—')+' · '+T('Custo por lead')+': '+(a.cpl!=null?fmtMoney(a.cpl):'—'));
    L.push('');
    a.signals.filter(s=>s.level!=='ok').forEach(s=>{ const x=sigText(s); L.push('• '+x.title+': '+x.value+' — '+x.note); });
    L.push('');
    L.push(T('O que eu faria')+':');
    a.actions.forEach((x,i)=>L.push((i+1)+'. '+actText(x,a)));
    return L.join('\n');
  }
  async function alCall(method){
    const st=$('alSt'), pre=$('alPrev');
    if(st) st.textContent=T('Consultando…');
    try{
      const res=await fetch('/api/alerts/test',{method});
      const body=await res.json().catch(()=>null);
      if(!body){ if(st) st.textContent=T('Sem resposta do servidor.'); return; }
      if(body.error){ if(st) st.textContent=alErr(body.error); return; }
      if(method==='GET'){
        if(pre){ pre.hidden=false; pre.textContent=body.text||T('Nenhuma campanha ativa com gasto agora.'); }
        if(st) st.textContent= body.configured? P('Vai para o número {0} pelo {1}.',body.to,body.provider==='meta'?'WhatsApp Cloud API':'Twilio') : T('WhatsApp ainda não configurado no servidor — o texto acima é só a prévia.');
      } else {
        if(st) st.textContent= body.sent? P('Enviado para {0}.',body.to) : (body.reason||T('Nada a enviar agora.'));
      }
    }catch(x){ if(st) st.textContent=T('Sem resposta do servidor.'); }
  }
  function alErr(e){
    const c=e&&e.code;
    if(c==='not_configured') return T('WhatsApp não configurado no servidor.');
    if(c==='token') return T('O token do WhatsApp expirou ou não tem permissão.');
    if(c==='needs_template') return T('Fora da janela de 24h o WhatsApp exige um modelo aprovado. Cadastre WHATSAPP_TEMPLATE.');
    if(c==='network') return T('Não foi possível falar com o provedor do WhatsApp.');
    return (e&&e.message)||T('Falha no envio.');
  }
  document.addEventListener('click',ev=>{
    if(ev.target&&ev.target.id==='alPreview'){ alCall('GET'); return; }
    if(ev.target&&ev.target.id==='alSend'){ alCall('POST'); return; }
    if(ev.target&&ev.target.id==='anCopy'){
      const txt=anPlainText(); const btn=ev.target;
      const done=()=>{ btn.textContent=T('Copiado'); setTimeout(()=>{btn.textContent=T('Copiar');},1800); };
      if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done,()=>fallbackCopy(txt,done));
      else fallbackCopy(txt,done);
    }
  });
  function fallbackCopy(txt,done){
    try{ const ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done(); }catch(x){}
  }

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
  if(inAnQ) inAnQ.addEventListener('input',()=>{
    fillSelect(selAnC, state.campaigns, state.anCamp&&state.anCamp.id, inAnQ.value);
    const first=selAnC.querySelector('option[value]:not([value=""])');
    if(first && !Array.prototype.some.call(selAnC.options,o=>o.value===(state.anCamp&&state.anCamp.id))) selAnC.value=first.value;
  });
  selAnC.addEventListener('change',()=>{ state.anCamp=state.campaigns.find(c=>c.id===selAnC.value)||null; try{localStorage.setItem('metaAnC',selAnC.value);}catch(x){} subscribeAn(); });
  selAnP.addEventListener('change',()=>{ state.anPeriod=selAnP.value; try{localStorage.setItem('metaAnP',selAnP.value);}catch(x){} subscribeAn(); });
  inAnT.addEventListener('input',()=>{ const v=parseFloat(String(inAnT.value).replace(',','.')); state.anTarget=isNaN(v)||v<=0?null:v; try{localStorage.setItem('metaAnT',inAnT.value);}catch(x){} renderAn(); });
  btnAn.addEventListener('click',()=>{ if(!state.mcp) return; btnAn.disabled=true; refreshAll(); setTimeout(()=>{btnAn.disabled=false;},1500); });
  try{ const sv=localStorage.getItem('metaAnP'); if(sv) selAnP.value=sv; state.anPeriod=selAnP.value;
    const tv=localStorage.getItem('metaAnT'); if(tv){ inAnT.value=tv; const n=parseFloat(String(tv).replace(',','.')); state.anTarget=isNaN(n)||n<=0?null:n; } }catch(x){}

  // ================= Alterações na Meta (pausar, ativar, orçamento) =================
  // Tudo passa por uma caixa de confirmação que mostra a mudança exata e pede
  // a senha de alteração. Sem APP_WRITE_PASSWORD no servidor, os botões nem
  // aparecem: o painel continua só leitura.
  state.writeEnabled=false; state.changes=[];
  async function loadWriteState(){
    try{ const r=await fetch('/api/meta/write'); const b=await r.json(); state.writeEnabled=!!b.enabled; state.changes=b.changes||[]; }
    catch(x){ state.writeEnabled=false; }
    document.documentElement.classList.toggle('can-write', state.writeEnabled);
    renderChanges();
  }
  // Botão que abre a confirmação. `spec` = {level,id,name, status:'PAUSED'|'ACTIVE'} ou {level,id,name,daily_budget,current}
  function wBtn(spec,label,cls){ return '<button type="button" class="wbtn'+(cls?' '+cls:'')+'" data-w="'+esc(JSON.stringify(spec))+'">'+esc(label)+'</button>'; }
  function toggleBtn(level,ent){
    if(!ent||!ent.id) return '';
    const on=ent.status==='ACTIVE';
    return wBtn({level,id:ent.id,name:ent.name,status:on?'PAUSED':'ACTIVE'}, on?T('Pausar'):T('Ativar'), on?'':'go');
  }
  const wm={spec:null,busy:false};
  function openWrite(spec){
    wm.spec=spec; wm.busy=false;
    const isBudget=spec.daily_budget!=null;
    $('wmTitle').textContent= isBudget? T('Alterar orçamento diário') : (spec.status==='PAUSED'? T('Pausar') : T('Ativar'));
    let what='';
    if(isBudget) what=P('{0}: {1} → {2}', spec.name, fmtMoney0(spec.current), fmtMoney0(spec.daily_budget));
    else what=spec.name+': '+(spec.status==='PAUSED'? T('ativo → pausado') : T('pausado → ativo'));
    $('wmWhat').textContent=what;
    const warn=$('wmWarn'); warn.hidden=true; warn.textContent='';
    if(isBudget&&spec.current){ const d=Math.abs(spec.daily_budget/spec.current-1)*100;
      if(d>20.5){ warn.hidden=false; warn.textContent=P('Mudança de {0}. Acima de 20% a Meta reinicia a fase de aprendizagem e a campanha volta a gastar caro por alguns dias.',pctSign(spec.daily_budget/spec.current*100-100)); } }
    if(!isBudget&&spec.level==='campaign'&&spec.status==='PAUSED'){ warn.hidden=false; warn.textContent=T('Pausar a campanha inteira para toda a entrega. Reativar depois não reinicia a aprendizagem, mas a Meta leva algumas horas para voltar ao ritmo.'); }
    $('wmReason').value=''; $('wmPass').value=''; $('wmErr').textContent='';
    $('wmOk').disabled=false; $('wmOk').textContent=T('Confirmar');
    $('wmOverlay').hidden=false; $('wmBox').hidden=false;
    setTimeout(()=>{ try{$('wmPass').focus();}catch(x){} },50);
  }
  function closeWrite(){ $('wmOverlay').hidden=true; $('wmBox').hidden=true; wm.spec=null; }
  function wErr(e){
    const c=e&&e.code;
    if(c==='write_disabled') return T('A alteração está desligada no servidor (falta APP_WRITE_PASSWORD).');
    if(c==='write_password_weak') return T('APP_WRITE_PASSWORD precisa ter pelo menos 8 caracteres.');
    if(c==='write_password_wrong') return T('Senha de alteração incorreta.');
    if(c==='too_many') return T('Muitas tentativas. Espere alguns minutos.');
    if(c==='blocked_by_policy'||c==='needs_reauth') return T('A Meta recusou: o token precisa da permissão ads_management e a conta precisa estar atribuída com "Gerenciar campanhas".')+' '+esc((e&&e.message)||'');
    return (e&&e.message)||T('Falha ao alterar.');
  }
  async function doWrite(){
    if(!wm.spec||wm.busy) return; wm.busy=true;
    const ok=$('wmOk'); ok.disabled=true; ok.textContent=T('Aplicando…'); $('wmErr').textContent='';
    const body={level:wm.spec.level,id:wm.spec.id,writePassword:$('wmPass').value,reason:$('wmReason').value};
    if(wm.spec.daily_budget!=null) body.daily_budget=wm.spec.daily_budget; else body.status=wm.spec.status;
    try{
      const r=await fetch('/api/meta/write',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const b=await r.json().catch(()=>null);
      if(!b||b.error){ $('wmErr').textContent=wErr(b&&b.error); ok.disabled=false; ok.textContent=T('Confirmar'); wm.busy=false; return; }
      closeWrite();
      showToast(T('Feito.')+' '+(b.after?esc(b.after.name)+': '+(body.status!==undefined?(b.after.status==='ACTIVE'?T('ativo'):T('pausado')):fmtMoney0(b.after.daily_budget)):''));
      await loadWriteState();
      refreshAll(); loadCrm();
    }catch(x){ $('wmErr').textContent=T('Sem resposta do servidor.'); ok.disabled=false; ok.textContent=T('Confirmar'); wm.busy=false; }
  }
  function showToast(html){ const t=$('toast'); if(!t) return; t.innerHTML=html; t.hidden=false; clearTimeout(showToast._t); showToast._t=setTimeout(()=>{t.hidden=true;},4000); }
  function renderChanges(){
    const el=$('chgList'); if(!el) return;
    if(!state.changes.length){ el.innerHTML='<p class="empty">'+T('Nenhuma alteração feita pelo painel desde a última reinicialização do servidor.')+'</p>'; return; }
    el.innerHTML='<div class="tblwrap"><table class="t"><thead><tr><th>'+T('Quando')+'</th><th>'+T('O quê')+'</th><th>'+T('De')+'</th><th>'+T('Para')+'</th><th>'+T('Motivo')+'</th></tr></thead><tbody>'+
      state.changes.map(c=>{ const isB=c.change&&c.change.daily_budget!==undefined;
        const f=isB?fmtMoney0(c.from):(c.from==='ACTIVE'?T('ativo'):T('pausado')), t=isB?fmtMoney0(c.to):(c.to==='ACTIVE'?T('ativo'):T('pausado'));
        return '<tr><td class="n">'+esc(I18N.fmtTime(Date.parse(c.at)))+' · '+esc(fmtDate(String(c.at).slice(0,10)))+'</td><td>'+esc(c.name||c.id)+' <i class="sub">'+esc(c.level)+'</i></td><td class="n">'+f+'</td><td class="n strong">'+t+'</td><td>'+esc(c.reason||'')+'</td></tr>'; }).join('')+
      '</tbody></table></div>';
  }
  // Orçamento: abre com o valor atual e deixa a pessoa digitar o novo.
  function openBudget(spec){
    const cur=spec.current||0;
    const v=prompt(P('Novo orçamento diário para {0} (hoje: {1}). Dica: {2} são +20%.',spec.name,fmtMoney0(cur),fmtMoney0(Math.round(cur*1.2))), String(Math.round(cur*1.2)));
    if(v==null) return;
    const n=parseFloat(String(v).replace(/[^\d.,]/g,'').replace(',','.'));
    if(!isFinite(n)||n<=0){ showToast(T('Valor inválido.')); return; }
    openWrite(Object.assign({},spec,{daily_budget:Math.round(n)}));
  }
  document.addEventListener('click',ev=>{
    const b=ev.target.closest&&ev.target.closest('[data-w]');
    if(b){ ev.preventDefault(); ev.stopPropagation(); let spec=null; try{ spec=JSON.parse(b.getAttribute('data-w')); }catch(x){}
      if(!spec) return; if(spec.askBudget) openBudget(spec); else openWrite(spec); return; }
    if(ev.target.id==='wmCancel'||ev.target.id==='wmOverlay'){ closeWrite(); return; }
    if(ev.target.id==='wmOk'){ doWrite(); return; }
  });
  document.addEventListener('keydown',ev=>{ if(ev.key==='Escape'&&!$('wmBox').hidden) closeWrite(); if(ev.key==='Enter'&&!$('wmBox').hidden&&document.activeElement&&document.activeElement.id==='wmPass') doWrite(); });
  loadWriteState();

  // ================= Criativos =================
  const crUi={type:'all',camp:'',sort:'verdict',show:'all',minLeads:3,top:0};
  function crInput(){
    const per=state.crPeriod||{date_preset:'last_14d'};
    const inp=baseInput(Object.assign({creatives:true,level:'creative'},per));
    if(crUi.camp) inp.filtering=[{field:'campaign.id',operator:'IN',value:[crUi.camp]}];
    return inp;
  }
  function subscribeCr(){
    state.subs.R.forEach(u=>{ try{u();}catch(x){} }); state.subs.R=[];
    state.data.R={}; state.err.R={}; state.upd.R=null; renderCr();
    if(!state.mcp || state.mode!=='cr') return;
    state.subs.R.push(watch(crInput(), (rows,at)=>{ state.data.R.rows=rows; delete state.err.R.rows; state.upd.R=at; renderCr(); updStatusCr(); },
      e=>{ state.err.R.rows=e; if(AUTHZ.has(e&&e.code)) delete state.data.R.rows; renderCr(); updStatusCr(); }));
  }
  function updStatusCr(){
    const e=state.err.R.rows;
    if(e){ bannerCr.hidden=false; bannerCr.className='banner '+(AUTHZ.has(e.code)?'bad':'warn'); bannerCr.innerHTML=trHtml(errText(e)); stLiveCr.innerHTML='<span class="dot err"></span>'+T('Sem conexão com o Gerenciador'); return; }
    bannerCr.hidden=true; stLiveCr.innerHTML='<span class="dot live"></span>'+T('Ao vivo · atualização automática a cada 5 min');
    stUpdCr.textContent= state.upd.R? P('Última atualização {0}', I18N.fmtTime(state.upd.R)) : '';
  }
  const VD={scale:'good',refresh:'warn',keep:'',few:'',replace:'bad'};
  function vdCr(v){ return v==='scale'?T('Escalar'):v==='refresh'?T('Bom, mas cansando'):v==='keep'?T('Manter'):v==='replace'?T('Trocar'):T('Poucos dados'); }
  function flagTxt(f){ return f==='fatigue'?T('público cansado'):f==='weak_hook'?T('gancho fraco'):f==='weak_hold'?T('não segura'):f==='strong_hook'?T('gancho forte'):f==='strong_hold'?T('segura até o fim'):f; }
  function crThumb(g){
    let inner;
    if(g.thumbnail) inner='<img class="crimg" src="'+esc(g.thumbnail)+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML=\'<div class=&quot;crimg crph&quot; title=&quot;'+esc(T('A miniatura expirou; atualiza no próximo ciclo.'))+'&quot;>'+(g.type==='video'?'▶':'▣')+'</div>\'">';
    else inner='<div class="crimg crph" title="'+esc(T('A Meta não devolveu miniatura para este criativo.'))+'">'+(g.type==='video'?'▶':'▣')+'</div>';
    // vídeo: botão que abre o player · imagem: abre a imagem grande
    const vids=(g.video_ids&&g.video_ids.length)?g.video_ids:(g.video_id?[g.video_id]:[]);
    const adPick=((g.ads||[]).find(a=>a.status==='ACTIVE')||(g.ads||[])[0]||{}).id||'';
    if(g.type==='video'&&(vids.length||g.story||adPick)){
      return '<button type="button" class="crplay" data-ad="'+esc(adPick)+'" data-vid="'+esc(vids[0]||'')+'" data-story="'+esc(g.story||'')+'" data-name="'+esc(g.name)+'" data-thumb="'+esc(g.thumbnail||'')+'" aria-label="'+esc(T('Assistir vídeo'))+'">'+inner+'<span class="crplay-ic" aria-hidden="true">▶</span></button>';
    }
    const big=g.image||g.thumbnail;
    if(big) return '<button type="button" class="crplay img" data-img="'+esc(big)+'" data-name="'+esc(g.name)+'" aria-label="'+esc(T('Ver imagem'))+'">'+inner+'</button>';
    return inner;
  }
  // tooltip da nota: quanto cada parte contribuiu, em palavras
  function partName(k){ return k==='cpl'?T('custo por lead'):k==='ctr'?T('CTR de link'):k==='hook'?T('gancho'):k==='hold'?T('retenção'):k; }
  function scoreTip(g){
    if(!g.scoreParts||!g.scoreParts.length) return '';
    return g.scoreParts.map(p=>partName(p.key)+': '+Math.round(p.rank)+'/100 ('+p.weight+'%)').join(' · ');
  }
  function crCard(g,r){
    const cpl=g.cpl!=null?fmtMoney(g.cpl):'—';
    const camps=(g.campaigns||[]).map(c=>shortName(c.name)).join(', ');
    let h='<div class="crc crc-'+g.verdict+(g.winner?' crc-win':'')+'">';
    h+='<div class="crthumb">'+crThumb(g)+'<span class="crtype">'+(g.type==='video'?T('Vídeo'):T('Imagem'))+'</span>'+
       (g.score!=null?'<span class="crscore'+(g.winner?' win':'')+'" title="'+esc(scoreTip(g))+'">'+T('Nota')+' <b>'+g.score+'</b>'+(g.rank?'<i>#'+g.rank+'</i>':'')+'</span>':'')+
       (g.verdict?'<span class="crvd '+(VD[g.verdict]||'')+'">'+esc(vdCr(g.verdict))+'</span>':'')+'</div>';
    h+='<div class="crbody"><div class="crname" title="'+esc(g.name)+'">'+esc(g.name)+'</div>'+
       '<div class="crcamps">'+esc(camps||'—')+(g.active_ads?'':' · <i>'+T('sem anúncio ativo')+'</i>')+'</div>';
    h+='<div class="crk"><div><span class="l">'+T('Custo/lead')+'</span><span class="v strong">'+cpl+'</span>'+(g.vsAvg!=null?'<span class="chip '+(g.vsAvg<=-5?'good':g.vsAvg>=5?'bad':'')+'">'+pctSign(g.vsAvg)+'</span>':'')+'</div>'+
       '<div><span class="l">'+T('Leads')+'</span><span class="v">'+fmtInt(g.leads)+'</span></div>'+
       '<div><span class="l">'+T('Gasto')+'</span><span class="v">'+fmtMoney0(g.spend)+'</span><span class="s">'+Math.round(g.share)+'%</span></div>'+
       '<div><span class="l">CTR</span><span class="v">'+(g.link_ctr!=null?fmtPct(g.link_ctr):(g.ctr!=null?fmtPct(g.ctr):'—'))+'</span></div>'+
       '<div><span class="l">'+T('Frequência')+'</span><span class="v">'+(g.frequency!=null?fmtX(g.frequency):'—')+'</span></div></div>';
    if(g.type==='video'&&g.impressions){
      const st=[[T('3 s'),g.views3s],[T('metade'),g.p50],[T('ThruPlay'),g.thruplay],[T('fim'),g.p100]];
      const base=g.impressions;
      h+='<div class="crfun">'+st.map(([l,v])=>'<div class="crf"><div class="crfbar"><div style="width:'+Math.min(100,v/base*100)+'%"></div></div><span class="l">'+esc(l)+'</span><span class="v">'+(base?Math.round(v/base*100):0)+'%</span></div>').join('')+'</div>';
      h+='<div class="crrates">'+(g.hook!=null?'<span>'+T('Gancho')+' <b>'+Math.round(g.hook)+'%</b></span>':'')+(g.hold!=null?'<span>'+T('Retenção')+' <b>'+Math.round(g.hold)+'%</b></span>':'')+(g.avg_watch!=null?'<span>'+T('Tempo médio')+' <b>'+fmtX(g.avg_watch)+' s</b></span>':'')+'</div>';
    }
    if(g.flags&&g.flags.length) h+='<div class="crflags">'+g.flags.map(f=>'<span class="tag '+(/strong/.test(f)?'good':'warn')+'">'+esc(flagTxt(f))+'</span>').join('')+'</div>';
    if(state.writeEnabled&&g.ads&&g.ads.length){
      const act=g.ads.filter(a=>a.status==='ACTIVE');
      if(act.length===1) h+='<div class="cract">'+wBtn({level:'ad',id:act[0].id,name:g.name,status:'PAUSED'},T('Pausar'))+'</div>';
      else if(act.length>1) h+='<div class="cract">'+act.map(a=>wBtn({level:'ad',id:a.id,name:a.name,status:'PAUSED'},T('Pausar')+' · '+shortName(a.name))).join('')+'</div>';
    }
    h+='</div></div>';
    return h;
  }
  function renderCr(){
    if(state.mode!=='cr') return;
    const body=crBody;
    const e=state.err.R.rows;
    if(e&&AUTHZ.has(e.code)){ body.innerHTML=trHtml('<div class="panel err"><p class="perr">'+errText(e)+'</p></div>'); return; }
    const rows=state.data.R.rows;
    if(!rows){ body.innerHTML=trHtml('<div class="panel"><p class="empty">'+(e?errText(e):T('Carregando criativos…'))+'</p></div>'); return; }
    const all=rankCreatives(rows,{rules:{minLeads:crUi.minLeads}});
    let list=all.list.filter(g=>crUi.type==='all'||g.type===crUi.type);
    if(crUi.show==='winners') list=list.filter(g=>g.winner);
    else if(crUi.show==='replace') list=list.filter(g=>g.verdict==='replace');
    else if(crUi.show==='few') list=list.filter(g=>!g.judged);
    // Recorte por posição: os N melhores entre os que sobraram, escolhidos pela
    // nota. Quem não tem nota não tem posição, então fica de fora.
    if(crUi.top>0){
      const ranked=list.filter(g=>g.score!=null).sort((a,b)=>b.score-a.score).slice(0,crUi.top);
      const keep=new Set(ranked.map(g=>g.creative_id||g.name));
      list=list.filter(g=>keep.has(g.creative_id||g.name));
    }
    if(crUi.sort==='score') list=list.slice().sort((a,b)=>(b.score==null?-1:b.score)-(a.score==null?-1:a.score));
    else if(crUi.sort==='cpl') list=list.slice().sort((a,b)=>(a.cpl==null)-(b.cpl==null)||a.cpl-b.cpl);
    else if(crUi.sort==='spend') list=list.slice().sort((a,b)=>b.spend-a.spend);
    else if(crUi.sort==='hook') list=list.slice().sort((a,b)=>(b.hook||0)-(a.hook||0));
    let h='';
    // resumo vídeo × imagem
    const v=all.video, im=all.image;
    h+='<div class="okpis crkpis">'+
      kpiD(T('Criativos com entrega'),fmtInt(all.list.length),P('{0} vídeos · {1} imagens',fmtInt(v.count),fmtInt(im.count)))+
      kpiD(T('Vencedores'),fmtInt(all.winners.length),P('de {0} com dado suficiente',fmtInt(all.judgedCount)))+
      kpiD(T('Custo por lead geral'),all.avgCpl!=null?fmtMoney(all.avgCpl):'—',P('{0} · {1} leads',fmtMoney0(all.totalSpend),fmtInt(all.totalLeads)))+
      kpiD(T('Vídeo'),v.cpl!=null?fmtMoney(v.cpl):'—',P('{0}% do gasto · {1} leads',Math.round(v.share),fmtInt(v.leads)))+
      kpiD(T('Imagem'),im.cpl!=null?fmtMoney(im.cpl):'—',P('{0}% do gasto · {1} leads',Math.round(im.share),fmtInt(im.leads)))+
      kpiD(T('Melhor gancho'),all.bestHook?Math.round(all.bestHook.hook)+'%':'—',all.bestHook?shortName(all.bestHook.name):'')+
      kpiD(T('Segura mais'),all.bestHold?Math.round(all.bestHold.hold)+'%':'—',all.bestHold?shortName(all.bestHold.name):'')+
      '</div>';
    // leitura
    if(all.list.length){
      const bits=[];
      if(v.cpl!=null&&im.cpl!=null){ const d=(v.cpl/im.cpl-1)*100; bits.push(d<-10?P('Vídeo está trazendo lead {0} mais barato que imagem.',pctSign(Math.abs(d)).replace('+','')):d>10?P('Imagem está trazendo lead {0} mais barato que vídeo.',pctSign(Math.abs(d)).replace('+','')):T('Vídeo e imagem estão custando parecido por lead.')); }
      if(all.best) bits.push(P('O melhor criativo é {0}: {1} por lead.',shortName(all.best.name),fmtMoney(all.best.cpl)));
      if(all.worst) bits.push(P('{0} está a {1} por lead, {2} acima da média — candidato a sair.',shortName(all.worst.name),fmtMoney(all.worst.cpl),pctSign(all.worst.vsAvg)));
      if(all.bestHook&&all.bestHold&&all.bestHook.creative_id!==all.bestHold.creative_id) bits.push(P('{0} tem o gancho mais forte; {1} é o que mais segura até o fim. Vale testar o começo de um com o resto do outro.',shortName(all.bestHook.name),shortName(all.bestHold.name)));
      h+='<div class="panel crread"><h3>'+T('Leitura')+' <small>'+T('o que os números dizem')+'</small></h3><ul class="plan">'+bits.map(b=>'<li>'+esc(b)+'</li>').join('')+'</ul></div>';
    }
    // filtros
    h+='<div class="lf crlf"><select id="crShow"><option value="all"'+(crUi.show==='all'?' selected':'')+'>'+T('Mostrar: todos')+'</option><option value="winners"'+(crUi.show==='winners'?' selected':'')+'>'+T('Mostrar: só os vencedores')+'</option><option value="replace"'+(crUi.show==='replace'?' selected':'')+'>'+T('Mostrar: só os candidatos a sair')+'</option><option value="few"'+(crUi.show==='few'?' selected':'')+'>'+T('Mostrar: só os sem dado suficiente')+'</option></select>'+
      '<select id="crType"><option value="all"'+(crUi.type==='all'?' selected':'')+'>'+T('Vídeos e imagens')+'</option><option value="video"'+(crUi.type==='video'?' selected':'')+'>'+T('Só vídeos')+'</option><option value="image"'+(crUi.type==='image'?' selected':'')+'>'+T('Só imagens')+'</option></select>'+
      '<select id="crSort"><option value="score"'+(crUi.sort==='score'?' selected':'')+'>'+T('Ordem: nota')+'</option><option value="verdict"'+(crUi.sort==='verdict'?' selected':'')+'>'+T('Ordem: veredito')+'</option><option value="cpl"'+(crUi.sort==='cpl'?' selected':'')+'>'+T('Ordem: custo por lead')+'</option><option value="spend"'+(crUi.sort==='spend'?' selected':'')+'>'+T('Ordem: gasto')+'</option><option value="hook"'+(crUi.sort==='hook'?' selected':'')+'>'+T('Ordem: gancho')+'</option></select>'+
      '<select id="crTop"><option value="0"'+(crUi.top===0?' selected':'')+'>'+T('Ranking: todos')+'</option><option value="3"'+(crUi.top===3?' selected':'')+'>'+T('Ranking: top 3')+'</option><option value="5"'+(crUi.top===5?' selected':'')+'>'+T('Ranking: top 5')+'</option><option value="10"'+(crUi.top===10?' selected':'')+'>'+T('Ranking: top 10')+'</option><option value="20"'+(crUi.top===20?' selected':'')+'>'+T('Ranking: top 20')+'</option></select>'+
      '<label class="crml" for="crMinL">'+T('Leads mín.')+'<input id="crMinL" type="number" min="1" max="99" step="1" value="'+crUi.minLeads+'"></label>'+
      '<button type="button" id="crAllTime" class="crbtn">'+T('Melhores de sempre')+'</button>'+
      '<span class="empty">'+P('{0} de {1}',fmtInt(list.length),fmtInt(all.list.length))+(crUi.top>0?' · '+T('por posição no ranking'):'')+'</span></div>';
    // cards
    if(!list.length) h+='<div class="panel"><p class="empty">'+(all.list.length?(crUi.show==='winners'?P('Nenhum criativo passou da nota {0} com custo por lead igual ou abaixo da média. Tente um período maior ou baixe o mínimo de leads.',all.winnerScore):T('Nenhum criativo neste filtro.')):T('Nenhum criativo com entrega no período.'))+'</p></div>';
    else h+='<div class="crgrid">'+list.map(g=>crCard(g,all)).join('')+'</div>';
    // tabela
    if(list.length){
      h+='<div class="panel"><h3>'+T('Ranking')+' <small>'+T('mesmos números, em tabela')+'</small></h3><div class="tblwrap"><table class="t"><thead><tr><th>#</th><th>'+T('Criativo')+'</th><th>'+T('Tipo')+'</th><th>'+T('Nota')+'</th><th>'+T('Veredito')+'</th><th>'+T('Leads')+'</th><th>'+T('Gasto')+'</th><th>'+T('Custo/lead')+'</th><th>'+T('vs média')+'</th><th>CTR</th><th>'+T('Gancho')+'</th><th>'+T('Retenção')+'</th><th>'+T('Freq.')+'</th></tr></thead><tbody>'+
        list.map(g=>'<tr><td class="n crpos">'+(g.rank?'#'+g.rank:'—')+'</td><td><span class="t" title="'+esc(g.name)+'">'+esc(g.name)+'</span></td><td>'+(g.type==='video'?T('Vídeo'):T('Imagem'))+'</td><td class="n">'+(g.score!=null?'<b class="crsn'+(g.winner?' win':'')+'" title="'+esc(scoreTip(g))+'">'+g.score+'</b>':'—')+'</td><td><span class="tag '+(VD[g.verdict]||'info')+'">'+esc(vdCr(g.verdict))+'</span></td><td class="n">'+fmtInt(g.leads)+'</td><td class="n">'+fmtMoney0(g.spend)+'</td><td class="n strong">'+(g.cpl!=null?fmtMoney(g.cpl):'—')+'</td><td class="n">'+(g.vsAvg!=null?'<span class="chip '+(g.vsAvg<=-5?'good':g.vsAvg>=5?'bad':'')+'">'+pctSign(g.vsAvg)+'</span>':'—')+'</td><td class="n">'+(g.link_ctr!=null?fmtPct(g.link_ctr):'—')+'</td><td class="n">'+(g.hook!=null?Math.round(g.hook)+'%':'—')+'</td><td class="n">'+(g.hold!=null?Math.round(g.hold)+'%':'—')+'</td><td class="n">'+(g.frequency!=null?fmtX(g.frequency):'—')+'</td></tr>').join('')+
        '</tbody></table></div></div>';
    }
    h+='<p class="empty anfoot">'+T('Gancho = quem viu pelo menos 3 segundos ÷ impressões. Retenção = ThruPlay (15 s ou o vídeo inteiro) ÷ quem viu 3 segundos. O veredito compara o custo por lead de cada criativo com a média de todos os criativos do período: 20% mais barato = escalar, 30% mais caro = trocar.')+' '+
      P('A nota vai de 0 a 100 e é a posição do criativo entre os outros do mesmo período: custo por lead pesa 50%, CTR de link 20%, gancho 15% e retenção 15% (imagem não tem gancho nem retenção, então o peso vai para as outras duas). Vencedor = nota {0} ou mais e custo por lead igual ou abaixo da média. Criativo com menos de {1} leads não recebe nota.',all.winnerScore,all.minLeads)+' '+
      T('Uma ressalva: o custo por lead depende também do formulário, do público e do leilão da época — dois criativos que rodaram em meses diferentes não são comparáveis só pela nota. Gancho, retenção e CTR medem o criativo em si.')+'</p>';
    body.innerHTML=trHtml(h);
  }

  // ---------- player de vídeo / imagem grande (aba Criativos) ----------
  const vp={ box:null, token:0 };
  (function mountPlayer(){
    const ov=document.createElement('div'); ov.id='vpOverlay'; ov.className='ld-overlay vp-ov'; ov.hidden=true;
    const box=document.createElement('div'); box.id='vpBox'; box.className='vp'; box.hidden=true; box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true');
    box.innerHTML='<div class="vp-head"><div class="vp-title" id="vpTitle"></div><button type="button" class="vp-x" id="vpClose" aria-label="'+esc(T('Fechar'))+'">×</button></div><div class="vp-body" id="vpBody"></div><div class="vp-foot" id="vpFoot"></div>';
    document.body.appendChild(ov); document.body.appendChild(box); vp.box=box;
    ov.addEventListener('click',closePlayer); $('vpClose').addEventListener('click',closePlayer);
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!box.hidden) closePlayer(); });
  })();
  function closePlayer(){
    vp.token++;
    const v=$('vpBody').querySelector('video'); if(v){ try{ v.pause(); v.removeAttribute('src'); v.load(); }catch(x){} }
    $('vpBody').innerHTML=''; $('vpBox').hidden=true; $('vpOverlay').hidden=true;
  }
  function fbLink(url){ return url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(T('Abrir no Facebook'))+' ↗</a>':''; }
  async function openPlayer(btn){
    const tok=++vp.token;
    $('vpTitle').textContent=btn.getAttribute('data-name')||'';
    $('vpOverlay').hidden=false; $('vpBox').hidden=false;
    const img=btn.getAttribute('data-img');
    if(img){ $('vpBody').innerHTML='<img class="vp-img" src="'+esc(img)+'" alt="" referrerpolicy="no-referrer">'; $('vpFoot').innerHTML=''; return; }
    const thumb=btn.getAttribute('data-thumb');
    $('vpBody').innerHTML='<div class="vp-wait">'+(thumb?'<img src="'+esc(thumb)+'" alt="" referrerpolicy="no-referrer">':'')+'<span>'+esc(T('Carregando vídeo…'))+'</span></div>';
    $('vpFoot').innerHTML='';
    const vid=btn.getAttribute('data-vid')||'', story=btn.getAttribute('data-story')||'', adId=btn.getAttribute('data-ad')||'';
    let v=null, err=null;
    try{
      const q=new URLSearchParams(); if(vid) q.set('id',vid); if(story) q.set('story',story); if(adId) q.set('ad',adId);
      const r=await fetch('/api/meta/video?'+q.toString()); const b=await r.json().catch(()=>null);
      if(!r.ok||!b||b.error) throw (b&&b.error)||{code:'tool_error'}; v=b.video;
    }catch(e){ err=e; }
    if(tok!==vp.token) return;
    if(v&&v.source){
      $('vpBody').innerHTML='<video class="vp-video" controls autoplay playsinline preload="auto"'+(thumb?' poster="'+esc(thumb)+'"':'')+'></video>';
      const el=$('vpBody').querySelector('video'); el.src=v.source;
      el.addEventListener('error',()=>{ if(tok!==vp.token) return; $('vpBody').innerHTML='<div class="vp-msg">'+esc(T('O endereço do vídeo expirou ou foi recusado pelo navegador.'))+'</div>'; $('vpFoot').innerHTML=fbLink(v.permalink); });
      $('vpFoot').innerHTML=(v.length?'<span>'+esc(P('{0} segundos',Math.round(v.length)))+'</span>':'')+fbLink(v.permalink);
      return;
    }
    if(v&&v.preview){
      $('vpBody').innerHTML='<iframe class="vp-prev" src="'+esc(v.preview)+'" allow="autoplay; encrypted-media; fullscreen" allowfullscreen scrolling="yes"></iframe>';
      $('vpFoot').innerHTML='<span>'+esc(T('Prévia do anúncio, como aparece no feed. Clique no vídeo para tocar.'))+'</span>'+fbLink(v.permalink);
      return;
    }
    if(err&&AUTHZ.has(err.code)){ $('vpBody').innerHTML='<div class="vp-msg">'+errText(err)+'</div>'; $('vpFoot').innerHTML=''; return; }
    const link=v&&v.permalink;
    const why=(v&&v.why&&v.why.length)? v.why : (err&&err.message? [err.message] : []);
    let h='<div class="vp-msg"><p>'+esc(T('A Meta não liberou o arquivo deste vídeo para o painel.'))+'</p>';
    if(link) h+='<p class="vp-acts"><a class="vp-btn" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">'+esc(T('Abrir no Facebook'))+' ↗</a>'+
      '<button type="button" class="vp-btn ghost" id="vpEmbed">'+esc(T('Tentar tocar aqui pelo Facebook'))+'</button></p>';
    if(why.length) h+='<details class="vp-why"><summary>'+esc(T('Por quê?'))+'</summary><ul>'+why.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul><p>'+esc(T('Normalmente é permissão: o usuário do sistema que gerou o token precisa ter acesso à página Tower Home Loans (pages_read_engagement). Veja a seção Criativos do README.'))+'</p></details>';
    h+='</div>';
    $('vpBody').innerHTML=h; $('vpFoot').innerHTML='';
    const eb=$('vpEmbed');
    if(eb) eb.addEventListener('click',()=>{ if(tok!==vp.token) return;
      $('vpBody').innerHTML='<iframe class="vp-frame" src="https://www.facebook.com/plugins/video.php?show_text=false&autoplay=true&href='+encodeURIComponent(link)+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
      $('vpFoot').innerHTML='<span>'+esc(T('Se aparecer "vídeo indisponível", o vídeo não é público; use Abrir no Facebook.'))+'</span>'+fbLink(link); });
  }
  crBody.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.crplay'); if(b){ e.preventDefault(); openPlayer(b); } });
  crBody.addEventListener('change',e=>{
    if(e.target.id==='crType'){crUi.type=e.target.value;saveCrUi();renderCr();}
    else if(e.target.id==='crSort'){crUi.sort=e.target.value;saveCrUi();renderCr();}
    else if(e.target.id==='crShow'){crUi.show=e.target.value;saveCrUi();renderCr();}
    else if(e.target.id==='crTop'){crUi.top=parseInt(e.target.value,10)||0;saveCrUi();renderCr();}
    else if(e.target.id==='crMinL'){ const n=Math.max(1,Math.min(99,parseInt(e.target.value,10)||3)); crUi.minLeads=n; e.target.value=n; saveCrUi(); renderCr(); }
  });
  // "Melhores de sempre": todas as campanhas, desde o início, ordenado por nota
  crBody.addEventListener('click',e=>{
    if(!(e.target&&e.target.id==='crAllTime')) return;
    crUi.camp=''; selCrC.value='';
    selPCr.value='maximum';
    crUi.show='winners'; crUi.sort='score'; crUi.top=10;
    saveCrUi();
    if(readCrPeriod()) subscribeCr(); else renderCr();
  });
  function saveCrUi(){ try{ localStorage.setItem('metaCrUi', JSON.stringify({type:crUi.type,sort:crUi.sort,show:crUi.show,minLeads:crUi.minLeads,top:crUi.top})); }catch(x){} }
  function readCrPeriod(){
    const v=selPCr.value, custom=v==='custom';
    $('rangeBoxR').hidden=!custom; $('rangeBoxR2').hidden=!custom;
    if(custom){ if(!dtFromR.value||!dtToR.value) return false; if(dtFromR.value>dtToR.value) return false; state.crPeriod={time_range:JSON.stringify({since:dtFromR.value,until:dtToR.value})}; }
    else state.crPeriod={date_preset:v};
    try{ localStorage.setItem('metaCrP', JSON.stringify({v, from:dtFromR.value, to:dtToR.value, camp:crUi.camp})); }catch(x){}
    return true;
  }
  selPCr.addEventListener('change',()=>{ if(readCrPeriod()) subscribeCr(); });
  dtFromR.addEventListener('change',()=>{ if(readCrPeriod()) subscribeCr(); });
  dtToR.addEventListener('change',()=>{ if(readCrPeriod()) subscribeCr(); });
  selCrC.addEventListener('change',()=>{ crUi.camp=selCrC.value; readCrPeriod(); subscribeCr(); });
  btnCr.addEventListener('click',()=>{ if(!state.mcp) return; btnCr.disabled=true; refreshAll(); setTimeout(()=>{btnCr.disabled=false;},1500); });
  try{ const sv=JSON.parse(localStorage.getItem('metaCrP')||'null'); if(sv&&sv.v){ selPCr.value=sv.v; dtFromR.value=sv.from||''; dtToR.value=sv.to||''; crUi.camp=sv.camp||''; } }catch(x){}
  try{ const su=JSON.parse(localStorage.getItem('metaCrUi')||'null'); if(su){ if(su.type)crUi.type=su.type; if(su.sort)crUi.sort=su.sort; if(su.show)crUi.show=su.show; if(su.minLeads)crUi.minLeads=Math.max(1,Math.min(99,su.minLeads)); if(su.top)crUi.top=[0,3,5,10,20].includes(su.top)?su.top:0; } }catch(x){}
  if(!dtToR.value){ const d=new Date(); dtToR.value=d.toISOString().slice(0,10); }
  if(!dtFromR.value){ const d=new Date(); d.setDate(d.getDate()-30); dtFromR.value=d.toISOString().slice(0,10); }
  readCrPeriod();

  // ================= Funil por agente =================
  // Mesma fonte da aba CRM (lib/ghl.js → crmSummary), com período e filtro
  // próprios. Só o que a API do GHL dá ao vivo: tempo de ligação e conversão
  // por transcrição ficam de fora (vêm do banco local, não da API).
  const selPG=$('selPG'), dtFromG=$('dtFromG'), dtToG=$('dtToG'), selAgG=$('selAgG'), btnG=$('btnRefreshG'), stLiveG=$('stLiveG'), stUpdG=$('stUpdG'), agBody=$('agBody');
  const AG_NONE='__none';
  const agUi={period:{date_preset:'last_30d'}, agent:'', timer:null};
  state.ag={key:null,data:null,err:null,loading:false,at:null};
  async function ghlFresh(period){
    const res=await fetch('/api/ghl',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({period, fresh:true})});
    let body=null; try{ body=await res.json(); }catch(e){ body=null; }
    if(!body) throw {code:'ghl_error',message:'Sem resposta do servidor.'};
    if(body.error) throw body.error;
    return body.payload;
  }
  function loadAg(force, fresh){
    const key=JSON.stringify(agUi.period);
    if(!force && state.ag.key===key && (state.ag.data||state.ag.loading)) return;
    if(state.ag.loading && state.ag.key===key) return;
    const same=state.ag.key===key;
    state.ag={key, data:same?state.ag.data:null, err:null, loading:true, at:same?state.ag.at:null};
    renderAg();
    (fresh?ghlFresh(agUi.period):ghlCall(agUi.period))
      .then(d=>{ if(state.ag.key!==key) return; state.ag.data=d; state.ag.loading=false; state.ag.at=Date.now(); renderAg(); })
      .catch(e=>{ if(state.ag.key!==key) return; state.ag.err=e; state.ag.loading=false; renderAg(); });
  }
  function stopAg(){ if(agUi.timer){ clearInterval(agUi.timer); agUi.timer=null; } }
  function startAg(){ stopAg(); loadAg(false); agUi.timer=setInterval(()=>{ if(state.mode==='ag') loadAg(true); else stopAg(); }, REFRESH_MS); }
  function updStatusG(){
    if(state.ag.err) stLiveG.innerHTML='<span class="dot err"></span>'+esc(T('CRM sem resposta'));
    else if(state.ag.data) stLiveG.innerHTML='<span class="dot live"></span>'+esc(T('Ao vivo · CRM, a cada 5 min'));
    else stLiveG.innerHTML='<span class="dot"></span>'+esc(T('Carregando o CRM…'));
    stUpdG.textContent= state.ag.at? P('Última atualização {0}', I18N.fmtTime(state.ag.at)) : '';
  }
  function agKey(a){ return a.agentId||AG_NONE; }
  function agPct(n,d){ return d? Math.round(n/d*100)+'%' : '—'; }
  function fillAgSelect(list){
    const cur=agUi.agent;
    const opts='<option value="">'+esc(T('Todos os atendentes'))+'</option>'+
      list.map(a=>'<option value="'+esc(agKey(a))+'"'+(agKey(a)===cur?' selected':'')+'>'+esc(a.agentId?a.name:T('Sem atendente'))+' · '+fmtInt(a.contacts)+'</option>').join('');
    if(selAgG.innerHTML!==opts) selAgG.innerHTML=opts;
    if(cur && !list.some(a=>agKey(a)===cur)){ agUi.agent=''; selAgG.value=''; }
  }
  function renderAg(){
    if(state.mode!=='ag') return;
    updStatusG();
    const d=state.ag.data;
    if(state.ag.err && !d){ agBody.innerHTML=trHtml('<div class="panel err"><p class="perr">'+crmErrText(state.ag.err)+'</p></div>'); return; }
    if(!d){ agBody.innerHTML=trHtml('<div class="panel"><p class="empty">Carregando dados do CRM…</p></div>'); return; }
    const all=(d.agents||[]).slice().sort((a,b)=>b.contacts-a.contacts);
    fillAgSelect(all);
    const total=all.reduce((t,a)=>t+a.contacts,0);
    const list=agUi.agent? all.filter(a=>agKey(a)===agUi.agent) : all;
    const s=list.reduce((t,a)=>({contacts:t.contacts+a.contacts, opp:t.opp+(a.withOpportunity||0), adv:t.adv+(a.advanced||0), closed:t.closed+(a.closed||0)}),{contacts:0,opp:0,adv:0,closed:0});
    let h='';
    if(state.ag.err) h+='<div class="banner warn">'+crmErrText(state.ag.err)+'</div>';
    if(!all.length){ agBody.innerHTML=trHtml(h+'<div class="panel"><p class="empty">Sem contatos no período.</p></div>'); return; }

    // KPIs e funil do recorte escolhido
    const who=agUi.agent? (list[0]&&list[0].agentId? list[0].name : T('Sem atendente')) : T('Todos os atendentes');
    h+='<div class="panel"><h3>'+esc(who)+' <small>funil do período</small></h3><div class="crmk">'+
      crmKpi('Leads recebidos', fmtInt(s.contacts), agUi.agent? P('{0} do total do período',agPct(s.contacts,total)) : P('{0} atendentes',fmtInt(all.filter(a=>a.agentId).length)))+
      crmKpi('Com oportunidade', fmtInt(s.opp), P('{0} dos leads',agPct(s.opp,s.contacts)))+
      crmKpi('Avançou', fmtInt(s.adv), P('{0} dos leads',agPct(s.adv,s.contacts)))+
      crmKpi('Fechou', fmtInt(s.closed), P('{0} dos leads',agPct(s.closed,s.contacts)))+
      '</div>';
    const steps=[['Leads recebidos',s.contacts],['Com oportunidade',s.opp],['Avançou',s.adv],['Fechou',s.closed]];
    const maxF=Math.max(1,s.contacts);
    h+='<div class="tblwrap"><table class="t agfun"><tbody>'+steps.map(([l,v],i)=>'<tr><td>'+l+'</td><td><div class="track"><div class="fill" style="width:'+(v/maxF*100)+'%"></div></div></td><td class="n">'+fmtInt(v)+'</td><td class="n sub">'+(i?agPct(v,s.contacts):'')+'</td></tr>').join('')+'</tbody></table></div></div>';

    // Tabela por atendente
    const maxC=Math.max(1,...list.map(a=>a.contacts));
    h+='<div class="panel"><h3>Por atendente <small>leads distribuídos e até onde chegaram</small></h3>'+
      '<div class="tblwrap"><table class="t"><thead><tr><th>Atendente</th><th></th><th>Leads</th><th>Fatia</th><th>Com oportunidade</th><th>Avançou</th><th>Fechou</th><th>Taxa de avanço</th></tr></thead><tbody>'+
      list.map(a=>{ const rate=a.contacts?(a.advanced||0)/a.contacts:0;
        return '<tr'+(a.agentId?'':' class="off"')+'><td>'+esc(a.agentId?a.name:T('Sem atendente'))+'</td>'+
          '<td><div class="track"><div class="fill" style="width:'+(a.contacts/maxC*100)+'%"></div></div></td>'+
          '<td class="n">'+fmtInt(a.contacts)+'</td><td class="n">'+agPct(a.contacts,total)+'</td>'+
          '<td class="n">'+fmtInt(a.withOpportunity||0)+' <i class="sub">'+agPct(a.withOpportunity||0,a.contacts)+'</i></td>'+
          '<td class="n">'+fmtInt(a.advanced||0)+'</td><td class="n">'+fmtInt(a.closed||0)+' <i class="sub">'+agPct(a.closed||0,a.contacts)+'</i></td>'+
          '<td class="agrate"><div class="track"><div class="fill" style="width:'+(rate*100)+'%"></div></div><span class="n">'+agPct(a.advanced||0,a.contacts)+'</span></td></tr>'; }).join('')+
      '</tbody></table></div>';
    const none=all.find(a=>!a.agentId);
    if(none&&none.contacts&&!agUi.agent) h+='<p class="empty" style="margin-top:8px">'+P('{0} leads do período estão sem atendente atribuído no CRM.',fmtInt(none.contacts))+'</p>';
    h+='<p class="empty" style="margin-top:6px">Taxa de avanço = leads que chegaram a documentos/pré-aprovação ou além ÷ leads recebidos. "Fechou" = pré-aprovado, fechado ou oportunidade ganha. Compare atendentes só dentro da mesma origem de leads.</p>';
    const bk=d.stageBuckets||{};
    const lst=x=>(x&&x.length)? x.map(esc).join(', ') : '—';
    h+='<p class="empty agrules">'+P('Etapas contadas como “avançou”: {0}. Como “fechou”: {1}. Fora do funil: {2}.', lst(bk.advanced), lst(bk.closed), lst(bk.unmatched))+'</p>';
    h+='<p class="empty">Tempo de ligação e conversão por transcrição não aparecem aqui: esses números vêm do banco de transcrições, não da API do GoHighLevel.</p>';
    h+='</div>';
    agBody.innerHTML=trHtml(h);
  }
  function readGPeriod(){
    const v=selPG.value, custom=v==='custom';
    $('rangeBoxG').hidden=!custom; $('rangeBoxG2').hidden=!custom;
    if(custom){ if(!dtFromG.value||!dtToG.value) return false; if(dtFromG.value>dtToG.value) return false; agUi.period={time_range:JSON.stringify({since:dtFromG.value,until:dtToG.value})}; }
    else agUi.period={date_preset:v};
    try{ localStorage.setItem('metaAgP', JSON.stringify({v, from:dtFromG.value, to:dtToG.value, agent:agUi.agent})); }catch(e){}
    return true;
  }
  selPG.addEventListener('change',()=>{ if(readGPeriod()) loadAg(false); });
  dtFromG.addEventListener('change',()=>{ if(readGPeriod()) loadAg(false); });
  dtToG.addEventListener('change',()=>{ if(readGPeriod()) loadAg(false); });
  selAgG.addEventListener('change',()=>{ agUi.agent=selAgG.value; readGPeriod(); renderAg(); });
  btnG.addEventListener('click',()=>{ btnG.disabled=true; loadAg(true, true); setTimeout(()=>{btnG.disabled=false;},1500); });
  try{ const sv=JSON.parse(localStorage.getItem('metaAgP')||'null'); if(sv&&sv.v){ selPG.value=sv.v; dtFromG.value=sv.from||''; dtToG.value=sv.to||''; agUi.agent=sv.agent||''; } }catch(e){}
  if(!dtToG.value){ const d=new Date(); dtToG.value=d.toISOString().slice(0,10); }
  if(!dtFromG.value){ const d=new Date(); d.setDate(d.getDate()-30); dtFromG.value=d.toISOString().slice(0,10); }
  readGPeriod();

  // ---------- mode switch ----------
  function setMode(m){
    if(state.mode===m) return;
    state.mode=m;
    [['tabCmp','cmp'],['tabAll','all'],['tabAn','an'],['tabCr','cr'],['tabCrm','crm'],['tabAg','ag']].forEach(([id,k])=>{ const el=$(id); el.classList.toggle('active',m===k); el.setAttribute('aria-selected',m===k); });
    $('viewCmp').hidden=m!=='cmp'; $('viewAll').hidden=m!=='all'; $('viewAn').hidden=m!=='an'; $('viewCr').hidden=m!=='cr'; $('viewCrm').hidden=m!=='crm'; $('viewAg').hidden=m!=='ag';
    try{ localStorage.setItem('metaMode',m); }catch(e){}
    const kill=k=>{ state.subs[k].forEach(u=>{try{u();}catch(e){}}); state.subs[k]=[]; };
    if(m!=='ag') stopAg();
    if(m==='ag'){ kill('A'); kill('B'); kill('O'); kill('C'); kill('N'); kill('R'); startAg(); }
    else if(m==='all'){ kill('A'); kill('B'); kill('C'); kill('N'); kill('R'); subscribeO(); }
    else if(m==='crm'){ kill('A'); kill('B'); kill('O'); kill('N'); kill('R'); state.crm={key:null,data:null,err:null,loading:false}; subscribeC(); }
    else if(m==='an'){ kill('A'); kill('B'); kill('O'); kill('C'); kill('R'); subscribeAn(); }
    else if(m==='cr'){ kill('A'); kill('B'); kill('O'); kill('C'); kill('N'); subscribeCr(); }
    else { kill('O'); kill('C'); kill('N'); kill('R'); state.crm={key:null,data:null,err:null,loading:false}; subscribe('A'); subscribe('B'); renderCompare(); }
  }
  $('tabCmp').addEventListener('click',()=>setMode('cmp'));
  $('tabAll').addEventListener('click',()=>setMode('all'));
  $('tabAn').addEventListener('click',()=>setMode('an'));
  $('tabCr').addEventListener('click',()=>setMode('cr'));
  $('tabCrm').addEventListener('click',()=>setMode('crm'));
  $('tabAg').addEventListener('click',()=>setMode('ag'));

  // ---------- campaigns list ----------
  function optionFor(c,chosenId){
    return '<option value="'+esc(c.id)+'"'+(c.id===chosenId?' selected':'')+'>'+esc(shortName(c.name))+(c.spend!=null?' · '+fmtMoney0(c.spend):'')+(c.leads?' · '+P('{0} leads',fmtInt(c.leads))+' · '+fmtMoney(c.cpl!=null?c.cpl:c.spend/c.leads)+'/lead':(c.spend?' · '+P('{0} leads','0'):''))+'</option>';
  }
  // Separadas em dois grupos: com 80 campanhas na conta, achar a ativa numa
  // lista corrida era garimpo.
  function fillSelect(sel, list, chosenId, filter){
    const q=String(filter||'').trim().toLowerCase();
    const shown=q? list.filter(c=>String(c.name).toLowerCase().includes(q)) : list;
    if(!shown.length){ sel.innerHTML='<option value="">'+esc(T('Nenhuma campanha com esse nome'))+'</option>'; sel.disabled=false; return; }
    const act=shown.filter(c=>c.status==='ACTIVE'), off=shown.filter(c=>c.status!=='ACTIVE');
    let h='';
    if(act.length) h+='<optgroup label="'+esc(T('Ativas'))+'">'+act.map(c=>optionFor(c,chosenId)).join('')+'</optgroup>';
    if(off.length) h+='<optgroup label="'+esc(T('Pausadas'))+'">'+off.map(c=>optionFor(c,chosenId)).join('')+'</optgroup>';
    sel.innerHTML=h;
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
      selCrC.innerHTML='<option value="">'+esc(T('Todas as campanhas'))+'</option>'+list.filter(c=>(c.spend||0)>0).map(c=>'<option value="'+esc(c.id)+'"'+(c.id===crUi.camp?' selected':'')+'>'+esc(shortName(c.name))+(c.status==='ACTIVE'?' · '+T('ativa'):'')+'</option>').join('');
      if(state.mode==='cr') subscribeCr();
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
    if(m==='all'||m==='crm'||m==='an'||m==='cr'||m==='ag'){ state.mode='cmp'; setMode(m); }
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
