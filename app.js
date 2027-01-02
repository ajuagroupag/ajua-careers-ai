/* AJUA Careers AI V1.8 — all job types: related work, interview categories and curated careers for every sector, not construction only. Cloud workspace for signed-in users; guest preview is fictional, demo modes stay local. */
'use strict';
const C=AjuaCore,$=q=>document.querySelector(q);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// i18n: t() translates core UI strings (English key = fallback).
const t=(text,vars)=>globalThis.AjuaI18n?globalThis.AjuaI18n.t(text,vars):text;
const samples=[
 {id:'s1',title:'Mechanical / HVAC Draftsman',company:'Example Engineering',location:'Dubai, UAE',type:'Full-time',category:'MEP',workMode:'On-site',posted:'2026-12-22',status:'Example',desc:'Prepare HVAC shop drawings, ductwork layouts and coordination.',skills:['HVAC','AutoCAD','ductwork','shop drawings'],sample:true},
 {id:'s2',title:'Quantity Surveyor',company:'Example Construction',location:'Abu Dhabi, UAE',type:'Full-time',category:'Civil',workMode:'On-site',posted:'2026-12-20',status:'Example',desc:'BOQ preparation, estimation and cost control.',skills:['BOQ','estimation','cost control','Excel'],sample:true},
 {id:'s3',title:'Staff Nurse',company:'Example Hospital',location:'Sharjah, UAE',type:'Full-time',category:'Healthcare',workMode:'On-site',posted:'2026-12-19',status:'Example',desc:'Patient care, vital signs and medicine rounds.',skills:['patient care','vital signs','first aid'],sample:true},
 {id:'s4',title:'Delivery Driver',company:'Example Logistics',location:'Colombo, Sri Lanka',type:'Contract',category:'Logistics',workMode:'On-site',posted:'2026-12-18',status:'Example',desc:'Deliver parcels safely and on time using route maps.',skills:['driving licence','route planning','delivery app'],sample:true},
 {id:'s5',title:'Mechanical Design Engineer',company:'Example Consulting',location:'Remote / Worldwide',type:'Full-time',category:'Consulting',workMode:'Remote',posted:'2026-12-10',status:'Expired',desc:'Fictional expired vacancy.',skills:['HVAC','design'],sample:true},
 {id:'s6',title:'Sales Executive',company:'Example Retail Group',location:'Dubai, UAE',type:'Full-time',category:'Retail',workMode:'On-site',posted:'2026-12-09',status:'Example',desc:'Help customers, explain products and reach sales targets.',skills:['sales','customer service','POS billing'],sample:true}
];
const sampleCompanies=[
 {id:'c1',name:'Example Engineering',location:'Dubai, UAE',industry:'MEP',hrEmail:'recruitment@example.invalid',website:'',careersUrl:'',source:'',evidence:'Fictional example',sample:true},
 {id:'c2',name:'Example Construction',location:'Abu Dhabi, UAE',industry:'Civil',careerEmail:'careers@example.invalid',source:'',evidence:'Fictional example',sample:true}
];
const providers=[['Built-in AI','AJ'],['OpenAI','OA'],['Gemini','G'],['Claude','C'],['DeepSeek','D'],['n8n / Custom','↔'],['Ollama','O']];
const pages=[['dashboard','⌂','Overview'],['jobs','⌕','Find jobs'],['saved','☆','Saved jobs'],['companies','▤','Companies'],['applications','▤','Applications'],['interview','✎','Interview preparation'],['profile','♙','Resume & profile'],['agents','◉','AI agents'],['storage','▣','Storage & privacy'],['settings','⚙','Preferences'],['admin','◇','Demo operations']];
const defaults=()=>({jobs:[],saved:[],hidden:[],companies:[],applications:[],profile:{},agents:[],prefs:{mode:'review',daily:false,language:'en',salary:'',location:''},selectedCv:'',events:[]});
let workspace='guest',state=defaults(),page='dashboard',vault=null,cvFiles=[],cvPrimary=null,loadSeq=0;
const filters={query:'',region:'',category:'',type:'',workMode:'',sort:'newest',activeOnly:true};
const canWork=()=>['demo-a','demo-b','cloud'].includes(workspace);
const cloudSession=()=>{try{return window.AjuaSupabaseAuth?window.AjuaSupabaseAuth.createClient().currentSession():null;}catch(e){return null;}};
let cloudWorkspace=null;
// V0.13 cloud collections (saved live jobs + application tracking).
const cloudData={saved:[],savedRevision:0,applications:[],applicationsRevision:0,status:'idle',error:''};
const cloudSync=()=>window.AjuaCloudSync.createCloudSync(window.AjuaSupabaseAuth.createClient());
async function loadCloudData(){
  if(workspace!=='cloud')return;
  try{
    const sync=cloudSync();
    const [saved,apps]=await Promise.all([sync.getSavedJobs(),sync.getApplications()]);
    cloudData.saved=saved.items;cloudData.savedRevision=saved.revision;
    cloudData.applications=apps.items;cloudData.applicationsRevision=apps.revision;
    cloudData.status='done';cloudData.error='';
  }catch(e){cloudData.status='error';cloudData.error=e.message||'Cloud sync unavailable.';}
  render();
}
async function persistCloudSaved(items){
  const r=await cloudSync().saveSavedJobs(items,cloudData.savedRevision);
  cloudData.saved=r.items;cloudData.savedRevision=r.revision;cloudData.status='done';cloudData.error='';
}
async function persistCloudApplications(items){
  const r=await cloudSync().saveApplications(items,cloudData.applicationsRevision);
  cloudData.applications=r.items;cloudData.applicationsRevision=r.revision;cloudData.status='done';cloudData.error='';
}
// V0.17 unified live job search (Remotive + Arbeitnow) for cloud users:
// one panel - keyword relevance + optional country/city + source chips.
// With a country/city, in-place jobs show first, related jobs from other
// countries / remote below a clear divider.
const liveJobs={query:'',location:'',locationMode:'worldwide',status:'idle',items:[],exactItems:[],relatedItems:[],relatedTerms:[],error:'',notices:[],sourceFilter:'All',started:false,seq:0};
let curatedTab=null; // 'gulf' | 'worldwide' | 'other' | null (context default)
const cloudProfileField=(cloudKey,localKey)=>(cloudWorkspace&&cloudWorkspace.profile&&cloudWorkspace.profile[cloudKey])||state.profile[localKey]||'';
// V0.19 bring your own AI: user's own provider key stays encrypted on this
// device (demo/byo-ai.js); built-in AJUA AI (Gemini gateway) is the default.
const byo={status:null,loading:false,filter:'available',openPanel:null};
const askAi={text:'',status:'idle',suggestions:null,error:''};
const byoClient=()=>window.AjuaByoAi?window.AjuaByoAi.createByoAi():null;
async function loadByoStatus(){
  if(byo.loading||!window.AjuaByoAi)return;
  byo.loading=true;
  try{byo.status=await byoClient().status();}catch(e){byo.status=null;}
  byo.loading=false;
  if(workspace==='cloud'&&['agents','jobs','dashboard','profile'].includes(page))render();
}
const activeAiId=()=>window.AjuaByoAi?window.AjuaByoAi.chooseActive(byo.status):null;
const activeAiLabel=()=>window.AjuaByoAi?window.AjuaByoAi.activeLabel(byo.status):'AJUA AI (Gemini)';
// One entry point for every AI feature: user's connected AI when active,
// otherwise the built-in Gemini gateway. Returns plain text either way.
async function runAiText(kind,payload){
  const id=activeAiId();
  if(id){
    const B=window.AjuaByoAi;
    const prompt=kind==='cv_draft'?B.buildCvDraftPrompt(payload)
      :kind==='match_explain'?B.buildMatchExplainPrompt(payload)
      :kind==='search_suggest'?B.buildSuggestPrompt(payload.request,payload)
      :kind==='interview_feedback'?B.buildInterviewPrompt(payload)
      :B.buildResultsSummaryPrompt(payload.jobs);
    return byoClient().chat(id,prompt);
  }
  const client=window.AjuaAiClient.createAiClient();
  const r=kind==='cv_draft'?await client.cvDraft(payload)
    :kind==='match_explain'?await client.matchExplain(payload)
    :kind==='search_suggest'?await client.searchSuggest(payload)
    :kind==='interview_feedback'?await client.interviewFeedback(payload)
    :await client.resultsSummary(payload);
  return r.text||'';
}

// V1.4 job alerts: saved searches on this device only. Checks run when
// the app opens and every 30 minutes while it stays open (free stack:
// there is no 24/7 server push, and the UI says so plainly).
const alertsUI={checking:false,error:'',seq:0,timer:null,started:false};
const alertStore=()=>window.AjuaAlerts?window.AjuaAlerts.createAlertStore():null;
function savedSearches(){const st=alertStore();return st?st.list():[];}
async function checkJobAlerts(manual){
  const st=alertStore(),L=window.AjuaLiveJobs;
  if(!st||!L||workspace!=='cloud'||alertsUI.checking)return;
  const searches=st.list();
  if(!searches.length)return;
  const seq=++alertsUI.seq;
  alertsUI.checking=true;alertsUI.error='';
  if(page==='jobs'||page==='dashboard')render();
  let totalNew=0;
  try{
    for(const search of searches){
      if(seq!==alertsUI.seq)return;
      const r=await L.searchAll(search.keyword,q=>window.AjuaRemotiveJobs.fetchJobs(q,{limit:50}),
        {location:search.location,locationMode:search.locationMode,includeRelated:search.includeRelated});
      if(seq!==alertsUI.seq)return;
      const res=st.recordCheck(search.id,r.items);
      if(res.newItems.length){
        totalNew+=res.newItems.length;
        const A=window.AjuaAlerts;
        if(A.shouldNotify({permission:window.Notification?Notification.permission:'denied',newCount:res.newItems.length})){
          const text=A.notificationText(search,res.newItems);
          try{new Notification(text.title,{body:text.body});}catch(e){/* notification is best-effort */}
        }
      }
    }
    if(manual)toast(totalNew?t('{n} new job(s) found for your saved searches.',{n:totalNew})
      :t('No new jobs since your last check.'));
  }catch(e){
    alertsUI.error=t('Alert check failed. Try again later.');
    if(manual)toast(alertsUI.error);
  }
  alertsUI.checking=false;
  if(page==='jobs'||page==='dashboard')render();
}
function startJobAlerts(){
  if(alertsUI.started)return;
  alertsUI.started=true;
  // First check shortly after open (baseline for new saves happens on
  // their first check), then every 30 minutes while the app stays open.
  setTimeout(()=>checkJobAlerts(false),4000);
  alertsUI.timer=setInterval(()=>checkJobAlerts(false),30*60*1000);
}
function jobShareLinks(job){
  const A=window.AjuaAlerts;
  if(!A)return {whatsapp:'#',email:'#'};
  return A.shareLinks({title:t('New job alert'),
    text:(job.title||'')+' — '+(job.company||'')+(job.location?' · '+job.location:''),
    url:job.url||''});
}
function alertsSection(){
  const A=window.AjuaAlerts;
  if(!A)return '';
  const searches=savedSearches();
  const totalNew=searches.reduce((n,x)=>n+(x.newJobs?x.newJobs.length:0),0);
  const perm=window.Notification?Notification.permission:'unsupported';
  const notifyBtn=perm==='granted'
    ?'<span class="tag green">'+esc(t('Notifications on'))+'</span>'
    :perm==='denied'
      ?'<span class="muted">'+esc(t('Notifications blocked in your browser settings.'))+'</span>'
      :'<button type="button" class="btn secondary" data-alert-notify="1">'+esc(t('Turn on notifications'))+'</button>';
  let body='';
  if(!searches.length){
    body='<div class="empty">'+esc(t('No saved searches yet. Search above, then press “Save this search” to get alerts for new jobs.'))+'</div>';
  }else{
    body=searches.map(search=>{
      const fresh=search.newJobs||[];
      const freshHtml=fresh.length
        ?'<h3>'+esc(t('New jobs for your saved search ({n})',{n:fresh.length}))+'</h3>'
          +'<div class="jobs">'+fresh.map(j=>{
            const links=jobShareLinks(j);
            return '<article class="job"><div class="job-main"><h3>'+esc(j.title)+'</h3>'
              +'<div class="meta">'+esc(j.company)+(j.location?' · '+esc(j.location):'')+'</div>'
              +'<div class="tags">'+(j.source?tag(j.source):'')+'<span class="tag green">'+esc(t('New'))+'</span></div></div>'
              +'<div class="job-actions">'
              +(j.url?'<a class="btn" href="'+esc(j.url)+'" target="_blank" rel="noopener noreferrer">'+esc(t('Open listing'))+'</a>':'')
              +'<a class="btn secondary" href="'+esc(links.whatsapp)+'" target="_blank" rel="noopener noreferrer">'+esc(t('Share via WhatsApp'))+'</a>'
              +'<a class="btn secondary" href="'+esc(links.email)+'">'+esc(t('Share by email'))+'</a>'
              +'</div></article>';}).join('')+'</div>'
          +'<div class="actions"><button type="button" class="btn secondary" data-alert-seen="'+esc(search.id)+'">'+esc(t('Mark as seen'))+'</button></div>'
        :'<p class="muted">'+esc(t('No new jobs since your last check.'))+'</p>';
      return '<article class="panel compact-panel saved-search-card"><div class="section-head"><h3>'+esc(A.searchLabel(search))+'</h3>'
        +(fresh.length?'<span class="tag green">'+esc(t('{n} new',{n:fresh.length}))+'</span>':'')+'</div>'
        +'<p class="muted">'+esc(search.lastCheckedAt
          ?t('Last checked: {time}',{time:new Date(search.lastCheckedAt).toLocaleString()})
          :t('Not checked yet'))+'</p>'+freshHtml
        +'<div class="actions"><button type="button" class="btn secondary" data-alert-run="'+esc(search.id)+'">'+esc(t('Run this search'))+'</button>'
        +'<button type="button" class="btn danger" data-alert-delete="'+esc(search.id)+'">'+esc(t('Delete saved search'))+'</button></div></article>';
    }).join('');
  }
  return '<section class="panel" id="job-alerts"><div class="section-head"><h2>'+esc(t('Job alerts'))
    +(totalNew?' ('+totalNew+')':'')+'</h2>'+notifyBtn+'</div>'
    +'<p class="muted">'+esc(t('Saved searches stay on this device only. Alerts check when you open the app and every 30 minutes while it stays open — this is not a 24/7 server alert, so keep opening the app to see new jobs.'))+'</p>'
    +(alertsUI.error?notice(alertsUI.error):'')
    +'<div class="actions"><button type="button" class="btn secondary" data-alert-check="1"'+(alertsUI.checking?' disabled':'')+'>'
    +esc(t(alertsUI.checking?'Checking for new jobs…':'Check now'))+'</button></div>'+body+'</section>';
}
// V1.4 interview preparation state (offline bank + optional AI practice).
const interviewUI={trade:'mep',level:'fresher',index:0,answer:'',feedback:'',status:'idle',error:''};
let applyPackState=null;
function listingEmail(job){
  const text=[job&&job.description,job&&job.searchText,job&&job.contactEmail].filter(Boolean).join(' ');
  const m=text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  return m?m[0]:'';
}
async function searchLiveJobs(query,location,mode){
  const L=window.AjuaLiveJobs;
  liveJobs.query=query||'';
  liveJobs.locationMode=L?L.normalizeLocationMode(mode,location)
    :(String(location||'').trim()?'place':'worldwide');
  liveJobs.location=liveJobs.locationMode==='worldwide'?'':(location||'').trim();
  liveJobs.started=true;
  const seq=++liveJobs.seq;
  liveJobs.status='loading';liveJobs.error='';liveJobs.notices=[];render();
  try{
    const r=await L.searchAll(liveJobs.query,q=>window.AjuaRemotiveJobs.fetchJobs(q,{limit:50}),
      {location:liveJobs.location,locationMode:liveJobs.locationMode,includeRelated:true});
    if(seq!==liveJobs.seq)return; // a newer search superseded this one
    liveJobs.items=r.items;liveJobs.exactItems=r.exactItems;
    liveJobs.relatedItems=r.relatedItems;liveJobs.relatedTerms=r.relatedTerms;
    liveJobs.notices=r.notices;liveJobs.status='done';
  }catch(e){
    if(seq!==liveJobs.seq)return;
    liveJobs.items=[];liveJobs.exactItems=[];liveJobs.relatedItems=[];
    liveJobs.relatedTerms=[];liveJobs.status='error';
    liveJobs.error=e.message||'Live job search failed.';
  }
  if(page==='jobs')render();
}
// V0.20 Companies hiring now: aggregate the same live listings by
// employer. Only companies named by a real listing are shown; contacts
// are never invented. seq guards against stale async responses.
const liveCompanies={query:'',status:'idle',companies:[],listings:0,relatedListings:0,error:'',notices:[],started:false,seq:0};
async function searchLiveCompanies(rawQuery,location,worldwide){
  const L=window.AjuaLiveJobs;
  const query=L?L.cleanCompanyQuery(rawQuery):String(rawQuery||'').trim();
  liveCompanies.started=true;
  if(!query){
    liveCompanies.query='';liveCompanies.status='error';
    liveCompanies.error='Type a company, industry or city to search (for example engineering, AutoCAD or Dubai).';
    liveCompanies.companies=[];liveCompanies.listings=0;
    if(page==='companies')render();
    return;
  }
  const seq=++liveCompanies.seq;
  liveCompanies.query=query;liveCompanies.status='loading';liveCompanies.error='';liveCompanies.notices=[];
  if(page==='companies')render();
  try{
    const r=await L.searchAll(query,q=>window.AjuaRemotiveJobs.fetchJobs(q,{limit:50}),
      {location:worldwide?'':(location||''),worldwide:!!worldwide,includeRelated:true});
    if(seq!==liveCompanies.seq)return; // a newer search superseded this one
    liveCompanies.listings=r.items.length;
    liveCompanies.relatedListings=r.relatedItems.length;
    liveCompanies.companies=L.aggregateCompanies(r.items);
    liveCompanies.notices=r.notices;liveCompanies.status='done';
  }catch(e){
    if(seq!==liveCompanies.seq)return;
    liveCompanies.companies=[];liveCompanies.listings=0;liveCompanies.status='error';
    liveCompanies.error=e.message||'Live company search failed.';
  }
  if(page==='companies')render();
}
// V0.21 guided company directory (OpenStreetMap via Overpass): the owner
// flow is 1) company type (construction-related first) 2) country name or
// Worldwide 3) Search. No auto-search on page open; one guided form also
// drives the hiring-now section below with the category keyword.
const dirSearch={category:'mep',country:'United Arab Emirates',worldwide:false,keyword:'',
  status:'idle',companies:[],total:0,error:'',label:'',seq:0};
async function searchDirectoryCompanies(){
  const D=window.AjuaCompanies||globalThis.AjuaCompanies;
  if(!D){dirSearch.status='error';dirSearch.error='Company directory is unavailable in this browser.';render();return;}
  const cat=D.categoryById(dirSearch.category);
  const seq=++dirSearch.seq;
  dirSearch.status='loading';dirSearch.error='';dirSearch.companies=[];dirSearch.total=0;
  dirSearch.label=cat.label+' \u00b7 '+(dirSearch.worldwide?'Worldwide':dirSearch.country);
  if(page==='companies')render();
  // Hiring-now section runs from the same form: category keyword (or the
  // typed keyword) + country as location filter where feasible.
  const hiringKeyword=(dirSearch.keyword||cat.keyword||'').trim();
  if(hiringKeyword)searchLiveCompanies(hiringKeyword,dirSearch.country,dirSearch.worldwide);
  try{
    const r=await D.searchCompanies({categoryId:dirSearch.category,country:dirSearch.country,
      worldwide:dirSearch.worldwide,keyword:dirSearch.keyword});
    if(seq!==dirSearch.seq)return;
    dirSearch.companies=r.companies;dirSearch.total=r.total;dirSearch.status='done';
  }catch(e){
    if(seq!==dirSearch.seq)return;
    dirSearch.status='error';dirSearch.error=e.message||'Company search failed.';
  }
  if(page==='companies')render();
}
function directoryCompanyCard(c,index){
  const initials=c.name.split(' ').map(x=>x[0]||'').join('').slice(0,2);
  const place=[c.city,c.country].filter(Boolean).join(', ');
  const mailRow=(label,email)=>'<p class="company-contact"><strong>'+esc(t(label))+':</strong> <a href="mailto:'+esc(email)+'">'+esc(email)+'</a></p>';
  let contacts='';
  c.hrEmails.forEach(e=>{contacts+=mailRow('HR / recruitment email',e);});
  c.companyEmails.forEach(e=>{contacts+=mailRow('Company email',e);});
  if(!c.hrEmails.length&&!c.companyEmails.length){
    contacts+='<p class="company-contact muted">'+esc(t(c.website?'No email published — website only.':'No email or website published.'))+'</p>';
  }
  if(c.website)contacts+='<p class="company-contact"><strong>'+esc(t('Website'))+':</strong> <a href="'+esc(c.website)+'" target="_blank" rel="noopener noreferrer">'+esc(c.website.replace(/^https?:\/\//,''))+'</a></p>';
  if(c.phone)contacts+='<p class="company-contact"><strong>'+esc(t('Phone'))+':</strong> <a href="tel:'+esc(c.phone.replace(/[^+0-9]/g,''))+'">'+esc(c.phone)+'</a></p>';
  if(c.address)contacts+='<p class="company-contact muted">'+esc(c.address)+'</p>';
  const already=state.companies.some(x=>C.companyKey(x)===C.companyKey({name:c.name,location:place||c.country}));
  return '<article class="panel compact-panel live-company-card directory-company-card"><div class="connector-head"><div class="company-icon">'+esc(initials)+'</div><div><h3>'+esc(c.name)+'</h3><p class="muted">'+esc(c.category)+(place?' \u00b7 '+esc(place):'')+'</p></div></div>'
    +contacts
    +'<div class="actions">'+((c.hrEmails[0]||c.companyEmails[0])?'<button type="button" class="btn" data-apply-directory="'+index+'">'+esc(t('Apply pack'))+'</button>':'')+'<button type="button" class="btn'+((c.hrEmails[0]||c.companyEmails[0])?' secondary':'')+'" data-save-directory="'+index+'"'+(already?' disabled':'')+'>'+esc(t(already?'Saved':'Save company'))+'</button>'
    +(c.mapUrl?'<a class="btn secondary" href="'+esc(c.mapUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(t('View on map'))+'</a>':'')
    +'</div></article>';
}
function liveCompanyCard(c){
  const initials=c.name.split(' ').map(x=>x[0]||'').join('').slice(0,2);
  const titles=c.listings.map(j=>'<li><a href="'+esc(j.url)+'" target="_blank" rel="noopener noreferrer">'+esc(j.title)+'</a>'+(j.location?' <span class="muted">· '+esc(j.location)+'</span>':'')+'</li>').join('');
  const first=c.listings[0];
  return '<article class="panel compact-panel live-company-card"><div class="connector-head"><div class="company-icon">'+esc(initials)+'</div><div><h3>'+esc(c.name)+'</h3><p class="muted">'+esc(t('{n} open role(s) found',{n:c.count}))+(c.locations.length?' · '+esc(c.locations.join(' · ')):'')+'</p></div></div>'
    +(c.sources.length?'<div class="tags">'+c.sources.map(src=>tag(src)).join('')+'</div>':'')
    +(titles?'<ul class="live-company-roles">'+titles+'</ul>':'')
    +'<div class="actions"><button type="button" class="btn" data-company-jobs="'+esc(c.name)+'">'+esc(t('View jobs'))+'</button>'
    +(first?'<a class="btn secondary" href="'+esc(first.url)+'" target="_blank" rel="noopener noreferrer">'+esc(t('Open listing'))+'</a>':'')
    +'</div></article>';
}
const applyLabel=j=>esc(t('Apply on {name}',{name:j.source||'Remotive'}));
function liveJobCard(j){
  const saved=cloudData.saved.some(x=>x.id===j.id);
  const skillHits=window.AjuaLiveJobs?window.AjuaLiveJobs.skillMatches(j,cloudProfileField('skills','skills')):[];
  const skillTag=skillHits.length?'<span class="tag green">'+esc(t('Skill keyword match'))+': '+esc(skillHits.join(', '))+'</span>':'';
  const scam=window.AjuaLiveJobs&&window.AjuaLiveJobs.scamCheck?window.AjuaLiveJobs.scamCheck(j):{level:'none'};
  const scamTag=scam.level==='none'?'':'<button type="button" class="tag scam-tag scam-'+scam.level+'" data-scam-check="'+esc(j.id)+'">⚠ '+esc(t(scam.level==='high'?'Warning signs found':'Check carefully'))+'</button>';
  const relatedTag=j.relatedTerm?'<span class="tag related-tag">'+esc(t('Related: {term}',{term:j.relatedTerm}))+'</span>':'';
  return '<article class="job"><div class="company-icon">'+esc(j.company.split(' ').map(x=>x[0]||'').join('').slice(0,2))+'</div><div class="job-main"><h3>'+esc(j.title)+'</h3><div class="meta">'+esc(j.company)+' · '+esc(j.location)+(j.posted?' · '+esc(j.posted):'')+'</div><div class="tags">'+tag(j.type)+(j.remote===false?'':tag('Remote'))+(j.category?tag(j.category):'')+(j.salary?tag(j.salary):'')+tag(j.source||'Live listing')+relatedTag+skillTag+scamTag+'</div>'+(j.description?'<p class="muted">'+esc(j.description)+'</p>':'')+'</div><div class="job-actions"><button type="button" class="bookmark '+(saved?'saved':'')+'" data-save-live="'+esc(j.id)+'" aria-label="'+esc(t(saved?'Remove saved job':'Save job'))+'">'+(saved?'★':'☆')+'</button><button type="button" class="btn secondary" data-explain-live="'+esc(j.id)+'">'+esc(t('Explain match'))+'</button><button type="button" class="btn secondary" data-track-live="'+esc(j.id)+'">'+esc(t('Track application'))+'</button>'
    +(listingEmail(j)?'<button type="button" class="btn" data-apply-live="'+esc(j.id)+'">'+esc(t('Apply pack'))+'</button>':'')
    +'<a class="btn secondary" href="'+esc(j.url)+'" target="_blank" rel="noopener noreferrer">'+applyLabel(j)+'</a></div></article>';
}
function cloudSavedSection(){
  if(cloudData.status==='error')return '<section class="panel"><h2>'+esc(t('Saved live jobs'))+'</h2>'+notice(cloudData.error)+'</section>';
  const items=cloudData.saved;
  return '<section class="panel"><h2>'+esc(t('Saved live jobs'))+'</h2><p class="muted">'+esc(t('Synced to your cloud workspace. Applying opens the listing on the source site.'))+'</p>'+(items.length?'<div class="jobs">'+items.map(j=>'<article class="job"><div class="company-icon">'+esc(j.company.split(' ').map(x=>x[0]||'').join('').slice(0,2))+'</div><div class="job-main"><h3>'+esc(j.title)+'</h3><div class="meta">'+esc(j.company)+' · '+esc(j.location)+(j.posted?' · '+esc(j.posted):'')+'</div><div class="tags">'+(j.type?tag(j.type):'')+(j.category?tag(j.category):'')+(j.salary?tag(j.salary):'')+tag(j.source||'Live listing')+'</div></div><div class="job-actions"><button type="button" class="btn secondary" data-track-saved="'+esc(j.id)+'">'+esc(t('Track application'))+'</button>'
      +(listingEmail(j)?'<button type="button" class="btn" data-apply-live="'+esc(j.id)+'">'+esc(t('Apply pack'))+'</button>':'')
      +'<a class="btn secondary" href="'+esc(j.url)+'" target="_blank" rel="noopener noreferrer">'+applyLabel(j)+'</a>'+button('Remove','data-remove-saved-live="'+esc(j.id)+'"','danger')+'</div></article>').join('')+'</div>':'<div class="empty">'+esc(t('No saved live jobs yet. Use the star on a live listing to save it here.'))+'</div>')+'</section>';
}
function cloudApplicationsSection(){
  const head='<div class="section-head"><h2>'+esc(t('Tracked applications'))+'</h2>'+button('Add application','data-add-cloud-app="1"')+'</div><p class="muted">'+esc(t('Synced to your cloud workspace. Tracking only — nothing is sent from here; apply on the source site.'))+'</p>';
  if(cloudData.status==='error')return '<section class="panel">'+head+notice(cloudData.error)+'</section>';
  const items=cloudData.applications;
  return '<section class="panel">'+head+(items.length?'<div class="tablewrap"><table><thead><tr><th>'+esc(t('Role / company'))+'</th><th>'+esc(t('Status'))+'</th><th>'+esc(t('Date'))+'</th><th>'+esc(t('Actions'))+'</th></tr></thead><tbody>'+items.map(a=>'<tr><td><strong>'+esc(a.title)+'</strong><p>'+esc(a.company)+(a.url?' · <a href="'+esc(a.url)+'" target="_blank" rel="noopener noreferrer">'+esc(t('Listing'))+'</a>':'')+'</p>'+(a.notes?'<p class="muted">'+esc(a.notes)+'</p>':'')+'</td><td>'+tag(a.status)+(a.source?' '+tag(a.source):'')+'</td><td>'+esc(a.date||'—')+'</td><td><div class="actions">'+button('Edit','data-edit-cloud-app="'+esc(a.id)+'"','secondary')+button('Delete','data-delete-cloud-app="'+esc(a.id)+'"','danger')+'</div></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">'+esc(t('No tracked applications yet. Add one, or track a saved/live job.'))+'</div>')+'</section>';
}
function cloudAppForm(a){
  a=a||{};
  modal('<h2>'+esc(t(a.id?'Edit application':'Add application'))+'</h2><form id="cloudappform"><input type="hidden" name="recordId" value="'+esc(a.id||'')+'"><input type="hidden" name="source" value="'+esc(a.source||'')+'">'+field('title','Job title',a.title,'text','required maxlength="300"')+field('company','Company',a.company,'text','maxlength="300"')+field('url','Job link (optional)',a.url,'url')+select('status','Status',window.AjuaCloudSync.APPLICATION_STATUSES,a.status||'Planned')+field('date','Date applied / planned',a.date,'date')+area('notes','Notes',a.notes,3)+'<div class="actions">'+close+submit('Save to cloud')+'</div></form>');
}
function maybeAutoSearchLiveJobs(){
  // First open of Find jobs for a cloud user: prefill the keyword from the
  // cloud profile job title and run the search once. Wait for the profile
  // to load first so the prefill is not missed.
  if(liveJobs.started||liveJobs.status!=='idle')return;
  if(!cloudWorkspace&&!state.profile.title)return;
  liveJobs.started=true;
  if(!liveJobs.query)liveJobs.query=cloudProfileField('jobTitle','title');
  queueMicrotask(()=>{if(workspace==='cloud')searchLiveJobs(liveJobs.query,liveJobs.location,liveJobs.locationMode);});
}
function askAiSection(){
  const sug=askAi.suggestions;
  const chip=(label,attr)=>'<button type="button" class="btn secondary" '+attr+'>'+esc(label)+'</button>';
  let body='';
  if(askAi.status==='loading')body='<p class="muted">'+esc(t('Asking {name} for search ideas…',{name:activeAiLabel()}))+'</p>';
  else if(askAi.status==='error')body=notice(askAi.error);
  else if(sug){
    body='<p class="muted">'+esc(t('Tap a suggestion to search real listings:'))+'</p><div class="actions">'
      +sug.keywords.map(k=>chip(k,'data-ask-keyword="'+esc(k)+'"')).join('')
      +sug.skills.map(k=>chip(t('Skill: {name}',{name:k}),'data-ask-keyword="'+esc(k)+'"')).join('')
      +sug.locations.map(l=>chip(t('In {place}',{place:l}),'data-ask-location="'+esc(l)+'"')).join('')
      +(sug.keywords.length&&sug.locations.length?chip(sug.keywords[0]+' in '+sug.locations[0],'data-ask-keyword="'+esc(sug.keywords[0])+'" data-ask-location="'+esc(sug.locations[0])+'"'):'')
      +'</div>';
  }
  const summary=liveJobs.items.length?'<div class="actions"><button type="button" class="btn secondary" data-ai-summary="1">'+esc(t('AI summary of these results'))+'</button></div>':'';
  return '<section class="panel"><h2>'+esc(t('Ask your AI'))+'</h2><p class="muted">'+esc(t('Describe the job you want in your own words, any language. Using:'))+' <b>'+esc(activeAiLabel())+'</b>. '+esc(t('AI only suggests searches — it never invents listings; real jobs come from Remotive, Arbeitnow and Jobicy below.'))+'</p><form id="askaiform" class="toolbar">'+area('askText','What job are you looking for?',askAi.text,2)+submit('Ask your AI')+'</form>'+body+summary+'</section>';
}

function safetyChecklistHtml(){
  const items=[
    'Never pay money for a job — no fee, deposit or visa charge to an agent or person.',
    'Check the company on its official website. Apply from there if you can.',
    'A real company email uses the company name, not Gmail or Yahoo.',
    'Do a real interview first. Send passport or bank details only after a written offer from the company.',
    'If it feels wrong, stop and report the listing on the source site.'];
  return '<ul class="safety-list">'+items.map(i=>'<li>'+esc(t(i))+'</li>').join('')+'</ul>';
}
function safetyModal(job){
  const check=job&&window.AjuaLiveJobs?window.AjuaLiveJobs.scamCheck(job):{level:'none',reasons:[]};
  modal('<h2>'+esc(t(check.level==='high'?'Warning signs found':'Check carefully'))+'</h2>'
    +(job?'<p><b>'+esc(job.title)+'</b> · '+esc(job.company)+'</p>':'')
    +(check.reasons.length?'<p>'+esc(t('We found these warning signs in this listing. It does not prove the job is fake — please check carefully before you apply or share anything:'))+'</p><ul class="safety-list">'
      +check.reasons.map(r=>'<li>'+esc(t(r.reason))+'</li>').join('')+'</ul>'
      :'<p>'+esc(t('No warning signs found in this listing text. Still check carefully before you apply or share anything:'))+'</p>')
    +'<h3>'+esc(t('Stay safe'))+'</h3>'+safetyChecklistHtml()
    +'<div class="actions">'+button('Close','data-close','secondary')+'</div>');
}
function isGulfPlace(place){
  return /\b(dubai|uae|emirates|abu dhabi|sharjah|qatar|doha|saudi|riyadh|jeddah|kuwait|oman|muscat|bahrain|gulf)\b/i.test(String(place||''));
}
function curatedCards(list){
  return list.map(c=>'<article class="panel compact-panel curated-card"><h3>'+esc(c.name)+'</h3>'
    +'<p class="muted">'+esc(c.city)+', '+esc(c.country)+' · '+esc(t(c.type))+'</p>'
    +'<div class="actions"><a class="btn secondary" href="'+esc(c.careersUrl)+'" target="_blank" rel="noopener noreferrer">'
    +esc(t(c.linkKind==='careers'?'Official careers page':'Official website'))+'</a></div></article>').join('');
}
// V1.3: curated official careers pages with Gulf / Worldwide tabs.
// V1.5 adds a third tab, Worldwide — other sectors (healthcare,
// logistics, retail, hospitality, IT, food service), so curated links
// cover all kinds of work. Default tab follows context; every
// directory stays one tap away.
function curatedDirectorySection(defaultTab){
  const D=window.AjuaCompanies||globalThis.AjuaCompanies;
  const lists={gulf:(D&&D.CURATED_GULF)||[],worldwide:(D&&D.CURATED_WORLDWIDE)||[],
    other:(D&&D.CURATED_OTHER)||[]};
  if(!lists.gulf.length&&!lists.worldwide.length&&!lists.other.length)return '';
  let tab=curatedTab||defaultTab||'gulf';
  if(!lists[tab]||!lists[tab].length)tab=lists.gulf.length?'gulf':'worldwide';
  const list=lists[tab];
  const tabBtn=(id,label)=>'<button type="button" class="btn '+(tab===id?'':'secondary')
    +'" data-curated-tab="'+id+'" aria-pressed="'+(tab===id)+'">'+esc(t(label))+'</button>';
  const headings={gulf:'Gulf construction & MEP companies — official careers pages',
    worldwide:'Worldwide construction & MEP companies — official careers pages',
    other:'Worldwide employers in other sectors — official careers pages'};
  const descs={gulf:'Curated links to big Gulf employers. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.',
    worldwide:'Curated links to big construction and MEP employers around the world. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.',
    other:'Curated links to big employers in healthcare, logistics, retail, hospitality, IT and food service. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.'};
  return '<section class="panel"><h2>'+esc(t(headings[tab]))+'</h2>'
    +'<div class="actions" role="group" aria-label="'+esc(t('Curated careers directory'))+'">'
    +tabBtn('gulf','Gulf')+tabBtn('worldwide','Worldwide')+tabBtn('other','Other sectors')+'</div>'
    +'<p class="muted">'+esc(t(descs[tab]))+'</p>'
    +'<div class="company-grid live-company-grid">'+curatedCards(list)+'</div>'
    +'<div class="actions">'+nav('companies','Search companies by type and country','secondary')+'</div></section>';
}
function curatedGulfSection(){return curatedDirectorySection('gulf');}
function liveGroupHtml(items,place,mode){
  // Location subgroups inside one exact/related group.
  const L=window.AjuaLiveJobs;
  if(mode==='worldwide'||!place){
    return items.length?'<div class="jobs">'+items.map(liveJobCard).join('')+'</div>':'';
  }
  const groups=L.filterByLocationMode(items,place,mode);
  let html='<div class="section-head live-group-head"><h3>'+esc(t('Jobs in {place} ({n})',{place,n:groups.local.length}))+'</h3></div>'
    +(groups.local.length?'<div class="jobs">'+groups.local.map(liveJobCard).join('')+'</div>'
      :'<div class="empty">'+esc(t('No live jobs in {place} right now from our sources.',{place}))+'</div>');
  if(mode!=='exact'){
    html+='<div class="live-location-divider" role="separator" aria-label="'+esc(t('Other countries / remote below'))+'"><span>'+esc(t('Other countries / remote below'))+'</span></div>'
      +'<div class="section-head live-group-head"><h3>'+esc(t(mode==='remote'
        ?'Remote jobs ({n})':'Related jobs in other countries / remote ({n})',{n:groups.related.length}))+'</h3></div>'
      +(groups.related.length?'<div class="jobs">'+groups.related.map(liveJobCard).join('')+'</div>'
        :'<div class="empty">'+esc(t('No related live jobs in other countries right now.'))+'</div>');
  }
  return html;
}
function liveJobsSection(){
  const chips=['All','Remotive','Arbeitnow','Jobicy'].map(src=>'<button type="button" class="btn '+(liveJobs.sourceFilter===src?'':'secondary')+'" data-live-source="'+src+'" aria-pressed="'+(liveJobs.sourceFilter===src)+'">'+src+'</button>').join(' ');
  const bySource=items=>liveJobs.sourceFilter==='All'?items:items.filter(j=>(j.source||'Remotive')===liveJobs.sourceFilter);
  let body='';
  if(liveJobs.status==='loading')body='<div class="empty">'+esc(t('Loading live jobs…'))+'</div>';
  else if(liveJobs.status==='error')body='<div class="empty">'+esc(liveJobs.error)+'</div>';
  else if(liveJobs.status==='done'){
    const exact=bySource(liveJobs.exactItems||[]);
    const related=bySource(liveJobs.relatedItems||[]);
    const mode=liveJobs.locationMode||'worldwide';
    if(exact.length||related.length){
      body='<div class="section-head"><h2>'+esc(t("Exact matches for '{term}' ({n})",{term:liveJobs.query||'—',n:exact.length}))+'</h2>'
        +(mode==='worldwide'?'<span class="tag">'+esc(t('Worldwide (all countries)'))+'</span>':'')+'</div>'
        +(exact.length?liveGroupHtml(exact,liveJobs.location,mode)
          :'<div class="empty">'+esc(t("No exact matches for '{term}' right now — related work is below.",{term:liveJobs.query}))+'</div>');
      if(related.length||(liveJobs.relatedTerms||[]).length){
        body+='<div class="live-location-divider related-divider" role="separator" aria-label="'+esc(t('Related work below'))+'"><span>'+esc(t('Related work below'))+'</span></div>'
          +'<div class="section-head"><h2>'+esc(t('Related work ({n})',{n:related.length}))+'</h2></div>'
          +'<p class="muted">'+esc(t('Jobs related to {term}: {terms}. Each card shows the related keyword that found it.',{term:liveJobs.query,terms:(liveJobs.relatedTerms||[]).join(', ')}))+'</p>'
          +(related.length?liveGroupHtml(related,liveJobs.location,mode)
            :'<div class="empty">'+esc(t('No related work found right now.'))+'</div>');
      }
    }
    else if(liveJobs.items.length)body='<div class="empty">'+esc(t('No {source} jobs in these results. Try the All filter.',{source:liveJobs.sourceFilter}))+'</div>';
    else body='<div class="empty">'+esc(t("No matching live jobs for '{term}' right now.",{term:liveJobs.query||'—'}))
      +' '+esc(t('Try a broader keyword (e.g. nurse, driver, teacher, sales) or check again later — new listings arrive daily.'))+'</div>';
  }
  else body='<div class="empty">'+esc(t('Search live jobs from around the world.'))+'</div>';
  const notices=liveJobs.notices&&liveJobs.notices.length?notice(liveJobs.notices.join(' ')):'';
  const L=window.AjuaLiveJobs;
  const localExact=liveJobs.location&&L
    ?L.filterByLocationMode(liveJobs.exactItems||[],liveJobs.location,liveJobs.locationMode).local.length:0;
  const gulfThin=liveJobs.status==='done'&&isGulfPlace(liveJobs.location)&&localExact<3;
  const worldwideThin=liveJobs.status==='done'&&liveJobs.locationMode==='worldwide'
    &&(liveJobs.exactItems||[]).length+(liveJobs.relatedItems||[]).length<3;
  const modeOptions=[['worldwide','Worldwide (all countries)'],
    ['place','Country / city first, other countries below'],
    ['exact','Exact place only'],
    ['remote','Country / city first, include remote below']];
  return '<div class="notice safety-banner">🛡 '+esc(t('Stay safe: never pay money for a job.'))+' <button type="button" class="linkbtn" data-safety="1">'+esc(t('How to check a job'))+'</button></div>'
    +'<section class="panel"><h2>'+esc(t('Live jobs'))+'</h2><p class="muted">'+esc(t('Real listings, updated by the sources, for every kind of work — nurse, driver, teacher, sales, chef, warehouse, construction and more. Exact matches for your keyword are shown first, then related work below a divider. Choose Worldwide for all countries, or a country/city to see jobs there first. Applying opens the listing on the source site.'))+'</p>'
    +'<form id="livejobsform" class="toolbar live-jobs-form">'+field('liveQuery','Keyword (e.g. nurse, driver, teacher, sales, draftsman)',liveJobs.query)
    +select('liveLocationMode','Location',modeOptions,liveJobs.locationMode||'worldwide')
    +field('liveLocation','Country / city (for place choices)',liveJobs.location)
    +submit('Search live jobs')+'</form>'
    +'<div class="actions"><label class="checkrow"><input type="checkbox" id="alert-related" checked> '+esc(t('Include related work'))+'</label>'
    +'<button type="button" class="btn secondary" data-alert-save="1">'+esc(t('Save this search'))+'</button></div>'
    +'<div class="actions" role="group" aria-label="'+esc(t('Filter by source'))+'">'+chips+'</div>'
    +'<p class="muted">'+esc(t('“Skill keyword match” only means a skill from your profile appears in the listing text — it is not a qualification score.'))+'</p>'
    +notices+body
    +'<p class="muted">Jobs via <a href="https://remotive.com" target="_blank" rel="noopener noreferrer">Remotive</a>, <a href="https://www.arbeitnow.com" target="_blank" rel="noopener noreferrer">Arbeitnow</a> and <a href="https://jobicy.com" target="_blank" rel="noopener noreferrer">Jobicy</a></p></section>'
    +(gulfThin?curatedDirectorySection('gulf'):worldwideThin?curatedDirectorySection('worldwide'):'')
    +alertsSection();
}
async function loadCloudWorkspace(){const session=cloudSession();if(!session)return;try{cloudWorkspace=await window.AjuaSupabaseAuth.createClient().getWorkspace();
      if(workspace==='cloud'&&cloudWorkspace.profile){state.profile={...state.profile,name:cloudWorkspace.profile.fullName||'',title:cloudWorkspace.profile.jobTitle||'',location:cloudWorkspace.profile.location||'',skills:cloudWorkspace.profile.skills||''};}
      render();loadCloudData();}catch(e){cloudWorkspace=null;}}
const workspaceLabel=()=>{const session=cloudSession();if(session&&session.user&&session.user.email)return session.user.email;return t({'guest':'Guest preview','demo-a':'Fictional workspace A','demo-b':'Fictional workspace B','legacy':'Existing local draft'}[workspace]||'Guest preview');};
const all=()=>[...state.jobs,...samples];
const allCompanies=()=>[...state.companies,...sampleCompanies];
function toast(t){
  const inline=$('#modal-message');
  if(inline&&$('#modal').open){inline.textContent=t;inline.hidden=false;inline.scrollIntoView?.({block:'nearest'});}
  $('#toast').textContent=t;$('#toast').style.display='block';clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$('#toast').style.display='none',4000);}
let loadedUI=null;
function loadState(id){
  const initial=defaults();
  if(id==='demo-a')initial.profile={name:'Demo Candidate A',title:'HVAC Draftsman',skills:'HVAC, AutoCAD, ductwork, shop drawings',target:'Dubai, UAE'};
  if(id==='demo-b')initial.profile={name:'Demo Candidate B',title:'Quantity Surveyor',skills:'BOQ, estimation, Excel',target:'Colombo, Sri Lanka'};
  try{loadedUI=localStorage.getItem(demoLocalKey(id));const old=JSON.parse(loadedUI||'{}');const merged={...initial,...old,prefs:{...initial.prefs,...old.prefs}};
    for(const k of ['jobs','companies','saved','hidden','applications','agents','events'])if(!Array.isArray(merged[k]))merged[k]=[];
    return merged;
  }catch{return initial;}
}
function checkWorkspaceCopy(){
  if(localStorage.getItem(demoLocalKey(workspace))!==loadedUI)
    throw new Error('Workspace changed in another tab. Keep your edits and reopen this workspace before saving.');
}
function persist(next=state){
  if(!canWork())throw new Error('Choose a local demo workspace first.');
  const key=demoLocalKey(workspace);
  checkWorkspaceCopy();
  const raw=JSON.stringify(next);
  localStorage.setItem(key,raw);loadedUI=raw;state=next;
}
function mutate(fn){const next=structuredClone(state);fn(next);persist(next);}
const uid=()=>crypto.randomUUID?.()||'local-'+Date.now()+'-'+Math.random().toString(36).slice(2);
function log(next,kind){next.events=[{kind,at:new Date().toISOString()},...next.events].slice(0,50);}
function switchWorkspace(id){
  if(!['guest','demo-a','demo-b','cloud'].includes(id))return;
  reviewStart=null;loadSeq++;workspace=id;state=id==='guest'?defaults():loadState(id);
  vault=id==='guest'?null:AjuaVault.forWorkspace(id);cvFiles=[];cvPrimary=null;
  if($('#modal').open)$('#modal').close();
  Object.assign(filters,{query:'',region:'',category:'',type:'',workMode:'',sort:'newest',activeOnly:true});
  Object.assign(liveJobs,{query:'',location:'',locationMode:'worldwide',status:'idle',items:[],exactItems:[],relatedItems:[],relatedTerms:[],error:'',notices:[],sourceFilter:'All',started:false});liveJobs.seq++;curatedTab=null;
  Object.assign(askAi,{text:'',status:'idle',suggestions:null,error:''});
  Object.assign(liveCompanies,{query:'',status:'idle',companies:[],listings:0,relatedListings:0,error:'',notices:[],started:false});liveCompanies.seq++;
  Object.assign(dirSearch,{status:'idle',companies:[],total:0,error:'',label:''});dirSearch.seq++;
  go('dashboard');render();if(id==='cloud')startJobAlerts();if(canWork()){loadVault();demoRefresh(id);}
}
function go(p){if(location.hash==='#'+p){page=p;render();}else location.hash=p;}
function route(){page=location.hash.slice(1)||'dashboard';if(![...pages.map(x=>x[0]),'account'].includes(page))page='dashboard';if(workspace==='cloud'&&page==='admin')page='dashboard';render();$('#side').classList.remove('open');}
const heading=(title,sub,a='')=>'<div class="page-top"><div><h1>'+esc(t(title))+'</h1><p>'+esc(t(sub))+'</p></div>'+a+'</div>';
const button=(label,attr='',cls='')=>'<button type="button" class="btn '+cls+'" '+attr+'>'+esc(t(label))+'</button>';
const submit=label=>'<button type="submit" class="btn">'+esc(t(label))+'</button>';
const nav=(p,t,cls='')=>button(t,'data-page="'+esc(p)+'"',cls);
const tag=label=>'<span class="tag">'+esc(t(label))+'</span>';
const close=button('Cancel','data-close','secondary');
const notice=text=>'<div class="notice">'+esc(t(text))+'</div>';
const field=(key,label,value='',type='text',extra='')=>'<div class="field"><label for="f-'+esc(key)+'">'+esc(t(label))+'</label><input id="f-'+esc(key)+'" name="'+esc(key)+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></div>';
const area=(key,label,value='',rows=4)=>'<div class="field"><label for="f-'+esc(key)+'">'+esc(t(label))+'</label><textarea id="f-'+esc(key)+'" name="'+esc(key)+'" rows="'+rows+'">'+esc(value)+'</textarea></div>';
const opt=(value,label,selected)=>'<option value="'+esc(value)+'" '+(String(value)===String(selected)?'selected':'')+'>'+esc(t(label))+'</option>';
const select=(key,label,options,value)=>'<div class="field"><label for="f-'+esc(key)+'">'+esc(t(label))+'</label><select id="f-'+esc(key)+'" name="'+esc(key)+'">'+options.map(x=>Array.isArray(x)?opt(x[0],x[1],value):opt(x,x,value)).join('')+'</select></div>';
function modal(h){const d=$('#modal');if(d.open)d.close();d.innerHTML=h+'<p id="modal-message" role="alert" hidden></p>';d.showModal();}
function endModal(){if($('#modal').open)$('#modal').close();render();}
const gate=()=>heading('Local workspace required','Guest access is limited to fictional discovery.')+'<section class="panel">'+notice('Choose a fictional demo workspace. No real login, credentials or email verification are active.')+nav('account','Choose workspace')+'</section>';
function selectedText(){
  const id=state.selectedCv||cvPrimary;
  if(id)return cvFiles.find(x=>x.id===id)?.reviewedText||'';
  return state.profile.skills||'';
}
function matchingSource(){
  const id=state.selectedCv||cvPrimary,f=cvFiles.find(x=>x.id===id);
  return id?(f?.reviewedText?'Matching source: '+f.name:'Selected resume has no available reviewed text; no match score.'):'Matching source: profile skills (no CV selected).';
}
function jobCard(j){
  const saved=state.saved.includes(j.id);const m=canWork()&&selectedText()?C.skillMatch(j,selectedText()):null;
  return '<article class="job"><div class="company-icon">'+esc(j.company.split(' ').map(x=>x[0]||'').join('').slice(0,2))+'</div><div class="job-main"><h3>'+esc(j.title)+'</h3><div class="meta">'+esc(j.company)+' · '+esc(j.location)+'</div><div class="tags">'+tag(j.type)+tag(j.category)+tag(j.sample?'Fictional listing':'Manual / unverified')+(j.status==='Expired'?tag('Expired'):'')+(j.workMode?tag(j.workMode):'')+(m?.score!=null?tag(m.score+'% keyword match'):'')+'</div></div><div class="job-actions">'+(canWork()?'<button type="button" class="bookmark '+(saved?'saved':'')+'" data-save="'+esc(j.id)+'" aria-label="'+esc(t(saved?'Remove saved job':'Save job'))+'">'+(saved?'★':'☆')+'</button>':'')+button('View','data-view="'+esc(j.id)+'"','secondary')+'</div></article>';
}
function dashboard(){
  const cloud=workspace==='cloud';
  return heading('Overview',cloud?'Your cloud workspace: live jobs, saved roles and application tracking.':'Guest preview with fictional examples. Sign in for live jobs and cloud sync.',nav('jobs','Find jobs'))+
   '<section class="hero"><div><h2>'+esc(t('Find the right role, with AI by your side.'))+'</h2><p>'+esc(t(cloud?'Live remote listings, device-only original CVs, and AI drafting from your reviewed facts only.':'Fictional job discovery in guest preview. Sign in for live listings, cloud sync and AI drafting.'))+'</p><p class="muted">'+esc(t('For every kind of work: nurse, driver, teacher, sales, chef, warehouse, security, construction and more.'))+'</p>'+nav(cloud?'jobs':canWork()?'agents':'jobs',cloud?'Find live jobs':canWork()?'Explore AI agents':'Find jobs')+'</div><div class="symbol" aria-hidden="true">✳</div></section>'+
   '<div class="stats">'+[['Saved jobs',cloud?cloudData.saved.length:state.saved.length,cloud?'Cloud synced':'Local shortlist'],['Applications',cloud?cloudData.applications.length:state.applications.length,cloud?'Cloud synced':'Local tracking only'],['AI assistant',cloud?(activeAiId()?window.AjuaByoAi.PROVIDERS[activeAiId()].label:'Gemini'):'0',cloud?t('Using: {name}',{name:activeAiLabel()}):'No live calls'],['Profile',cloudWorkspace&&cloudWorkspace.profile?cloudWorkspace.profile.fullName:(state.profile.name?'Started':'Not set'),cloudWorkspace?'Cloud synced':'Local workspace']].map(([a,b,c])=>'<div class="stat"><span>'+esc(t(a))+'</span><strong>'+esc(b)+'</strong><small>'+esc(t(c))+'</small></div>').join('')+'</div>'+
   (cloud&&savedSearches().some(x=>x.newJobs&&x.newJobs.length)?'<section class="panel"><h2>'+esc(t('New jobs for your saved search ({n})',{n:savedSearches().reduce((n,x)=>n+(x.newJobs?x.newJobs.length:0),0)}))+'</h2>'+nav('jobs','See new jobs','secondary')+'</section>':'')
   +(cloudWorkspace?'<section class="panel"><h2>'+esc(t('Cloud profile'))+'</h2><p><b>'+esc(cloudWorkspace.profile?.fullName||'')+'</b> · '+esc(cloudWorkspace.profile?.jobTitle||'')+' · '+esc(cloudWorkspace.profile?.location||'')+'</p><p>'+esc(t('Skills'))+': '+esc(cloudWorkspace.profile?.skills||'')+'</p><p>Quota used: '+esc(cloudWorkspace.quota_used_bytes)+' / '+esc(cloudWorkspace.quota_limit_bytes)+' bytes · Profile revision '+esc(cloudWorkspace.profile_revision)+'</p></section>':'')+(cloud?'<section class="panel"><h2>'+esc(t('Your workspace'))+'</h2><div class="checkrow">✓ '+esc(t('Live jobs via Remotive, Arbeitnow and Jobicy'))+'</div><div class="checkrow">✓ '+esc(t('Company search by type and country, with published contacts'))+'</div><div class="checkrow">✓ '+esc(t('Saved jobs and applications sync to cloud'))+'</div><div class="checkrow">✓ '+esc(t('AI drafting from your reviewed facts'))+'</div><div class="checkrow">✓ '+esc(t('Original CV files stay on this device'))+'</div>'+nav('saved','Saved jobs','secondary')+'</section>':'<div class="grid2"><section><div class="section-head"><h2>'+esc(t('Explore fictional roles'))+'</h2>'+nav('jobs','View all jobs','secondary')+'</div><div class="jobs">'+samples.slice(0,3).map(jobCard).join('')+'</div></section><section><div class="panel"><h2>'+esc(t('Guest preview'))+'</h2><p>'+esc(t('Examples are fictional. Sign in with a verified email for live listings, cloud sync and AI drafting.'))+'</p><div class="checkrow">✓ '+esc(t('Fictional examples'))+'</div><div class="checkrow">✓ '+esc(t('Device-only original CVs'))+'</div>'+nav('account','Account & workspace','secondary')+'</div></section></div>');
}
function jobsPage(){
  const saved=page==='saved';
  if(workspace==='cloud'){
    if(saved)return heading('Saved jobs','Review your shortlist.')+cloudSavedSection();
    maybeAutoSearchLiveJobs();
    return heading('Find jobs','One search across live listings from Remotive, Arbeitnow and Jobicy.')+askAiSection()+liveJobsSection();
  }
  const list=C.filterJobs(all().filter(j=>(!saved||state.saved.includes(j.id))&&!state.hidden.includes(j.id)),filters);
  return heading(saved?'Saved jobs':'Find jobs',saved?'Review your shortlist.':'Search fictional examples or add your own unverified records.',canWork()&&!saved?button('Add job','id="addjob"'):'')+
    notice('Fictional job records are not vacancies. Manual records have no independent verification. Sign in with a cloud account for live job listings.')+
    '<form id="filterform" class="panel compact-panel"><div class="formgrid">'+field('query','Keyword',filters.query)+field('region','Country / city',filters.region)+select('category','Industry',[['','All industries'],'Healthcare','Logistics','Retail','Hospitality','IT','Education','Finance','Security','Cleaning','MEP','Civil','Fit-out','Consulting','Other'],filters.category)+select('type','Employment type',[['','All types'],'Full-time','Part-time','Contract'],filters.type)+select('workMode','Work mode',[['','All modes'],'On-site','Hybrid','Remote'],filters.workMode)+select('sort','Sort',[['newest','Newest first'],['title','Title A\u2013Z']],filters.sort)+'</div>'+ (canWork()?select('cv','Resume for local keyword matching',[['','Primary / profile skills'],...cvFiles.filter(f=>f.reviewedText).map(f=>[f.id,f.name])],state.selectedCv)+'<p class="muted">'+esc(matchingSource())+'</p>':'')+'<label class="checkrow"><input name="activeOnly" type="checkbox" '+(filters.activeOnly?'checked':'')+'> Hide expired records</label>'+submit('Search')+'</form><div class="section-head"><h2>'+list.length+' result(s)</h2>'+(canWork()&&state.hidden.length?button('Restore hidden jobs','id="restore-hidden"','secondary'):'')+'</div><div class="jobs">'+(list.map(jobCard).join('')||'<div class="empty">No matching jobs.</div>')+'</div>';
}

// V1.0 cover letter + apply-by-email draft. Facts-only template built from
// the user's own saved profile; the user reviews, edits and sends it
// themselves from their own email app. Nothing is ever auto-sent.
function profileFacts(){
  const cp=(cloudWorkspace&&cloudWorkspace.profile)||{};
  return {name:cp.fullName||state.profile.name||'',title:cp.jobTitle||state.profile.title||'',
    location:cp.location||state.profile.location||'',skills:cp.skills||state.profile.skills||'',
    experience:state.profile.experience||'',education:state.profile.education||'',
    target:state.profile.target||'',email:state.profile.email||''};
}
function buildCoverLetter({company='',role=''}={}){
  const f=profileFacts();
  const subject=role?('Application for '+role+(company?' at '+company:''))
    :(company?('Application to '+company):'Job application');
  const lines=['Dear Hiring Team,',''];
  lines.push('I would like to express my interest in '
    +(role?('the '+role+' position'):'a suitable position')
    +(company?(' at '+company):'')+'.');
  if(f.title)lines.push('I am a '+f.title+(f.experience?(' with '+f.experience+' of experience'):'')+'.');
  else if(f.experience)lines.push('I have '+f.experience+' of experience.');
  if(f.skills)lines.push('My skills include: '+f.skills+'.');
  if(f.education)lines.push('Education: '+f.education+'.');
  if(f.target)lines.push('I am looking for opportunities in '+f.target+'.');
  lines.push('My CV is attached for your review. Please let me know if further information is required.','','Kind regards,',f.name||'[Your name]');
  if(f.email)lines.push(f.email);
  if(f.location)lines.push(f.location);
  return {subject,body:lines.join('\n')};
}
function emailDraftModal({title,to='',subject='',body=''}){
  modal('<h2>'+esc(t(title))+'</h2>'
    +notice('Review and edit this draft, then send it yourself from your own email app. Nothing is sent automatically. Remember to attach your CV.')
    +'<form id="emaildraftform">'
    +field('draftTo','To (HR / company email)',to,'email')
    +field('draftSubject','Subject',subject)
    +area('draftBody','Message',body,10)
    +'<div class="actions">'+close
    +button('Copy draft','data-copy-draft="1"','secondary')
    +button('Download .txt','data-download-draft="1"','secondary')
    +button('Open in my email app','data-open-mailto="1"')
    +'</div></form>');
}

function openApplyPack({company='',role='',to='',listingUrl='',trackId=''}){
  const P=window.AjuaApplyPack;
  const pack=P?P.buildApplyPack({company,role,to,facts:profileFacts(),listingUrl})
    :{...buildCoverLetter({company,role}),to,coverLetter:'',checklist:[],filename:'apply-pack.txt'};
  applyPackState={company,role,listingUrl,trackId,pack};
  modal('<h2>'+esc(t('One-tap apply pack'))+(company?' — '+esc(company):'')+'</h2>'
    +notice('Nothing is sent automatically. Review everything, attach your CV yourself, then send it yourself. The browser cannot attach files to an email for you.')
    +'<form id="applypackform">'
    +field('draftTo','To (HR / company email)',pack.to,'email')
    +field('draftSubject','Subject',pack.subject)
    +area('draftBody','Message',pack.body,9)
    +'<details><summary>'+esc(t('Cover letter'))+'</summary>'
    +area('draftCover','Cover letter',pack.coverLetter||'',9)+'</details>'
    +'<h3>'+esc(t('Before you send'))+'</h3><ul class="safety-list">'
    +(pack.checklist||[]).map(i=>'<li>'+esc(t(i))+'</li>').join('')+'</ul>'
    +'<div class="actions">'+close
    +button('Copy email','data-copy-draft="1"','secondary')
    +button('Download apply pack (.txt)','data-download-pack="1"','secondary')
    +button('Share apply text on WhatsApp','data-share-pack="1"','secondary')
    +button('Mark as applied','data-mark-applied="1"','secondary')
    +button('Open email app','data-open-mailto="1"')
    +'</div></form>');
}
function companyEmail(c){return c.hrEmail||c.careerEmail||c.mainEmail||'';}
function companyCard(c){
  const mail=(label,email)=>email?'<p class="company-contact"><strong>'+esc(t(label))+':</strong> <a href="mailto:'+esc(email)+'">'+esc(email)+'</a></p>':'';
  const link=(label,url)=>url?'<p class="company-contact"><strong>'+esc(t(label))+':</strong> <a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(String(url).replace(/^https?:\/\//,''))+'</a></p>':'';
  let contacts=mail('HR / recruitment email',c.hrEmail)+mail('Careers email',c.careerEmail)+mail('Company email',c.mainEmail);
  if(!companyEmail(c))contacts+='<p class="company-contact muted">'+esc(t(c.website?'No email published — website only.':'No email or website recorded.'))+'</p>';
  contacts+=link('Website',c.website)+link('Careers page',c.careersUrl);
  if(c.phone)contacts+='<p class="company-contact"><strong>'+esc(t('Phone'))+':</strong> <a href="tel:'+esc(String(c.phone).replace(/[^+0-9]/g,''))+'">'+esc(c.phone)+'</a></p>';
  const email=companyEmail(c);
  return '<article class="panel compact-panel"><div class="section-head"><div><h3>'+esc(c.name)+'</h3><p>'+esc(c.location)+' \u00b7 '+esc(t(c.industry||'Not specified'))+'</p></div>'+tag(c.sample?'Fictional example':'Saved by you')+'</div>'
    +contacts
    +(c.source?'<p class="muted">'+esc(t('Source'))+': '+esc(c.source)+'</p>':'')
    +'<div class="actions">'
    +(!c.sample&&email?button('Apply pack','data-apply-email="'+esc(c.id)+'"'):'')
    +(!c.sample?button('Edit','data-edit-company="'+esc(c.id)+'"','secondary')+button('Remove','data-remove-company="'+esc(c.id)+'"','danger'):'')
    +'</div></article>';
}
let companyQuery='';
const companyMatches=(c,q)=>window.AjuaLiveJobs
  ?window.AjuaLiveJobs.tokenMatchText([c.name,c.location,c.industry].join(' '),q)
  :C.normalize([c.name,c.location,c.industry].join(' ')).includes(C.normalize(q));
function savedCompaniesSection(cloud){
  const pool=cloud?state.companies:allCompanies();
  const list=pool.filter(c=>companyMatches(c,companyQuery));
  const empty=cloud
    ?(state.companies.length?'No saved companies match your search.':'No saved companies yet. Add one, or import a CSV — records stay on this device.')
    :'No matching companies.';
  return '<section class="panel"><div class="section-head"><h2>'+esc(t(cloud?'Your saved companies':'Local company directory'))+'</h2>'+button('Add company','id="addcompany"')+'</div>'
    +'<p class="muted">'+esc(t(cloud?'Companies you added yourself, stored on this device only. Contact preference: published HR / recruitment → careers email or careers website → general corporate contact. Manual entries stay unverified.'
      :'Contact preference: published HR / recruitment → careers email or careers website → general corporate contact. Examples are fictional; manual entries stay unverified.'))+'</p>'
    +'<form id="companysearch" class="toolbar">'+field('companyQuery',cloud?'Search your saved companies':'Company / location',companyQuery)+submit('Search')+'</form>'
    +'<div class="actions">'+button('Import CSV','id="import-companies"','secondary')+button('Export companies CSV','id="export-companies"','secondary')+'</div>'
    +'<div class="company-grid">'+(list.map(companyCard).join('')||'<div class="empty">'+esc(t(empty))+'</div>')+'</div></section>';
}
function guidedCompanyForm(){
  const D=window.AjuaCompanies||globalThis.AjuaCompanies;
  if(!D)return notice('Company directory is unavailable in this browser.');
  const groups={};
  D.CATEGORIES.forEach(c=>{(groups[c.group]=groups[c.group]||[]).push(c);});
  const options=Object.keys(groups).map(g=>'<optgroup label="'+esc(t(g))+'">'
    +groups[g].map(c=>opt(c.id,c.label,dirSearch.category)).join('')+'</optgroup>').join('');
  const countries=D.COUNTRIES.map(c=>'<option value="'+esc(c[0])+'"></option>').join('');
  return '<form id="guidedcompanysearch" class="guided-company-form">'
    +'<div class="guided-step"><h3>'+esc(t('Step 1 — What type of company?'))+'</h3>'
    +'<div class="field"><label for="f-dirCategory">'+esc(t('Company type (construction-related first)'))+'</label>'
    +'<select id="f-dirCategory" name="dirCategory">'+options+'</select></div>'
    +field('dirKeyword','Keyword (required for Other; optional to narrow, e.g. steel)',dirSearch.keyword)
    +'</div>'
    +'<div class="guided-step"><h3>'+esc(t('Step 2 — Which country?'))+'</h3>'
    +'<div class="field"><label for="f-dirCountry">'+esc(t('Country name'))+'</label>'
    +'<input id="f-dirCountry" name="dirCountry" type="text" list="dir-countries" value="'+esc(dirSearch.country)+'" autocomplete="off" '+(dirSearch.worldwide?'disabled':'')+'></div>'
    +'<datalist id="dir-countries">'+countries+'</datalist>'
    +'<label class="checkrow"><input name="dirWorldwide" type="checkbox" '+(dirSearch.worldwide?'checked':'')+'> '+esc(t('Worldwide (all countries)'))+'</label>'
    +'</div>'
    +'<div class="guided-step"><h3>'+esc(t('Step 3 — Search'))+'</h3>'
    +'<p class="muted">'+esc(t('Results show every published way to reach each company: HR / recruitment email first, then company email; where no email is published, website only — plus phone, address and map when available. We never invent emails.'))+'</p>'
    +submit('Search companies')+'</div></form>';
}
function companiesPage(){
  if(workspace!=='cloud'){
    return heading('Companies','Local company directory and contact evidence.')+savedCompaniesSection(false);
  }
  const ds=dirSearch;
  let dirBody='';
  if(ds.status==='idle')dirBody='<div class="empty">'+esc(t('Choose a company type and country above, then press Search companies. Examples: MEP + United Arab Emirates, Healthcare + India, Logistics + Worldwide.'))+'</div>';
  else if(ds.status==='loading')dirBody='<div class="empty">'+esc(t('Searching {label}… this can take a few seconds.',{label:ds.label}))+'</div>';
  else if(ds.status==='error')dirBody='<div class="empty">'+esc(ds.error)+'</div>';
  else if(ds.companies.length){
    const withEmail=ds.companies.filter(c=>c.hrEmails.length||c.companyEmails.length).length;
    dirBody='<div class="section-head"><h2>'+esc(t('{n} companies found',{n:ds.total}))+'</h2><span class="muted">'+esc(ds.label)
      +(ds.total>ds.companies.length?' \u00b7 showing first '+ds.companies.length+', contact-rich first':'')
      +' \u00b7 '+withEmail+' of shown publish an email</span></div>'
      +'<div class="company-grid live-company-grid">'+ds.companies.map(directoryCompanyCard).join('')+'</div>';
  }
  else dirBody='<div class="empty">No '+esc(ds.label)+' companies found in OpenStreetMap. Coverage varies by country and type \u2014 try Construction (general), a different country, or Worldwide.</div>';
  const lc=liveCompanies;
  let hireBody='';
  if(lc.status==='loading')hireBody='<div class="empty">'+esc(t('Checking live listings…'))+'</div>';
  else if(lc.status==='error')hireBody='<div class="empty">'+esc(lc.error)+'</div>';
  else if(lc.status==='done'&&lc.companies.length)hireBody='<div class="section-head"><h2>'+esc(t('{n} companies hiring now',{n:lc.companies.length}))+'</h2>'
    +(ds.worldwide?'<span class="tag">'+esc(t('Worldwide (all countries)'))+'</span>':'')
    +'<span class="muted">'+esc(t('from {n} live listing(s) matching “{query}” — exact type first, related work included',{n:lc.listings,query:lc.query}))
    +(lc.relatedListings?' · '+esc(t('{n} from related work',{n:lc.relatedListings})):'')+'</span></div>'
    +'<div class="company-grid live-company-grid">'+lc.companies.map(liveCompanyCard).join('')+'</div>';
  else if(lc.status==='done')hireBody='<div class="empty">'+esc(t('No companies hiring for this type in live listings right now. Remotive, Arbeitnow and Jobicy are remote- and Europe-heavy, so some types and places may be few. Try Worldwide or a different type.'))+'</div>';
  else hireBody='<div class="empty">'+esc(t('Press Search above and hiring companies for that type will also appear here.'))+'</div>';
  const notices=lc.notices&&lc.notices.length?notice(lc.notices.join(' ')):'';
  return heading('Companies','Find real companies by type and country, with every published way to reach them.')
    +'<section class="panel"><h2>'+esc(t('Find companies'))+'</h2>'+guidedCompanyForm()+dirBody
    +'<p class="muted">Company data \u00a9 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> (ODbL), via the Overpass API. Only published contacts are shown.</p></section>'
    +'<section class="panel"><h2>'+esc(t('Companies hiring now (from live listings)'))+'</h2>'
    +'<p class="muted">'+esc(t(ds.worldwide
      ?'Same search, second source: companies named by live listings Worldwide for the chosen type and related work.'
      :'Same search, second source: companies named by live listings for the chosen type and country, with related work included.'))+'</p>'
    +notices+hireBody
    +'<p class="muted">Listings via <a href="https://remotive.com" target="_blank" rel="noopener noreferrer">Remotive</a>, <a href="https://www.arbeitnow.com" target="_blank" rel="noopener noreferrer">Arbeitnow</a> and <a href="https://jobicy.com" target="_blank" rel="noopener noreferrer">Jobicy</a></p></section>'
    +curatedDirectorySection(ds.worldwide?'worldwide':'gulf')+savedCompaniesSection(true);
}
function applicationsPage(){
  if(workspace==='cloud')return heading('Applications','Track applications you submit on source sites. Synced to your cloud workspace.')+cloudApplicationsSection()+(state.applications.length?'<section class="panel"><h2>Local draft records</h2><p class="muted">Older device-only drafts. Nothing is sent from here.</p></section>':'');
  return heading('Applications','Draft, review and track local records only.')+notice('No message or application can be sent. Simulated submissions are visibly separate from manually tracked statuses.')+
    (state.applications.length?'<div class="panel tablewrap"><table><thead><tr><th>Role / company</th><th>Status</th><th>Follow-up</th><th>Actions</th></tr></thead><tbody>'+state.applications.map(a=>'<tr><td><strong>'+esc(a.title)+'</strong><p>'+esc(a.company)+'</p></td><td>'+tag(a.status||'Planned')+(a.simulation?tag('Simulation'):'')+'</td><td>'+esc(a.followup||'—')+'</td><td><div class="actions">'+button('Review','data-app="'+esc(a.id)+'"','secondary')+button('Remove','data-remove-app="'+esc(a.id)+'"','danger')+'</div></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">No application records. Open a job and choose Prepare application.</div>');
}
function profilePage(){
  const p=state.profile;
  return heading('Resume & profile',workspace==='cloud'?'Profile syncs to your cloud workspace. Original CV files always stay on this device; only the primary reviewed text syncs.':'Profile is browser-local until explicit sync. Originals always stay on this device.')+'<form id="profileform" class="panel"><h2>'+esc(t('Professional details'))+'</h2><p>'+(workspace==='cloud'?'Saved to your cloud workspace. Contact email stays in this browser.':'Use fictional details only in demo workspaces.')+'</p><div class="formgrid">'+field('name','Full name',p.name)+field('email',workspace==='cloud'?'Contact email (browser only)':'Fictional contact email (browser only)',p.email,'email')+field('title','Job title',p.title)+field('location','Current country / city',p.location)+field('experience','Years of experience',p.experience)+field('target','Preferred job location',p.target)+field('education','Education',p.education)+'</div>'+area('skills','Skills / reviewed experience',p.skills)+submit(workspace==='cloud'?'Save profile to cloud':'Save profile')+'</form>'+(workspace==='cloud'?'<section class="panel"><h2>'+esc(t('Primary reviewed text sync'))+'</h2><p>Syncs only the reviewed text of your selected primary CV. The original file never uploads. Cloud revision: '+(cloudWorkspace?cloudWorkspace.primary_resume_revision:0)+'.</p><div class="actions"><button type="button" class="btn" data-sync-primary="1">'+esc(t('Sync primary reviewed text to cloud'))+'</button>'+'<button type="button" class="btn secondary" data-ai-draft="1">'+esc(t('AI draft from my profile'))+'</button>'+'<button type="button" class="btn secondary" data-cover-letter="1">'+esc(t('Cover letter draft'))+'</button>'+'</div><p class="muted">Using: '+esc(activeAiLabel())+'. AI drafting uses only your saved profile facts and never invents skills. Review every draft before using it.</p></section>':'')+'<section class="panel vault-panel"><h2>'+esc(t('Device resume vault'))+'</h2><p>Multiple original files (25 MiB per file), one primary reviewed text, separate local demo namespaces.</p>'+notice(workspace==='cloud'?'Original files stay in this browser on this device and are never uploaded. Anyone with access to this browser profile could open them, so keep your device locked. Optional exported backups are encrypted.':'Vault itself is not encrypted. Optional exported backups are encrypted. Demo workspace: use fictional CVs only. Original files are not uploaded.')+'<div id="vault-body" aria-live="polite">'+esc(t('Loading…'))+'</div></section>';
}
function backupActions(kind){
  return '<div class="actions">'+button('Export encrypted '+kind+' backup','data-backup-mode="export" data-backup-kind="'+kind+'"','secondary')+button('Import encrypted '+kind+' backup','data-backup-mode="import" data-backup-kind="'+kind+'"','secondary')+'</div>';
}
function backupForm(mode,kind){
  if(!['export','import'].includes(mode)||!['resumes','archive'].includes(kind))throw new Error('Unknown backup action.');
  const exporting=mode==='export',what=kind==='resumes'?'Original files, reviewed text and primary pointer. Existing originals are never overwritten; any duplicate resume ID rejects the entire import. Existing primary is kept.':'Verified migration copies only. Journal, pending plans and server state are NOT included or modified. Existing identical copies are skipped; conflicting copies reject the import.';
  modal('<h2>'+esc((exporting?'Export':'Import')+' encrypted '+kind+' backup')+'</h2>'+notice('Fictional data only. Same demo workspace only. Backup file stays on your device. No account credentials or server upload.')+
   '<p>'+esc(what)+'</p><p>Use a separate local backup passphrase. It is not saved or recoverable. Keep the file and passphrase safely; exported files are not automatic backups.</p>'+
   '<form id="backupform"><input type="hidden" name="mode" value="'+mode+'"><input type="hidden" name="kind" value="'+kind+'">'+
   (!exporting?'<div class="field"><label for="backup-file">Select .ajuabackup file</label><input type="file" id="backup-file" accept=".ajuabackup" required></div>':'')+
   field('passphrase','Local backup passphrase','','password','minlength="12" maxlength="256" autocomplete="off" required')+
   (exporting?field('repeat','Repeat passphrase','','password','minlength="12" maxlength="256" autocomplete="off" required'):'')+
   '<div class="actions">'+close+submit(exporting?'Encrypt & download':'Decrypt & import locally')+'</div></form>');
}
let backupBusy=false,reviewStart=null;
function vaultMarkup(){
  return '<div class="vault-upload"><label for="vault-file">'+esc(t('Add original PDF / DOCX'))+'</label>'+'<input type="file" id="vault-file" accept=".pdf,.docx" multiple><small class="muted">Originals remain on this browser. DOCX main document extraction is local and optional; PDF text must be pasted manually. Basic PDF signature only; no malware scan.</small>'+button('Add files','id="vault-add"')+'</div>'+backupActions('resumes')+'<p class="muted">'+esc(matchingSource())+'</p>'+button('Use primary / profile skills','id="vault-auto-select"','secondary')+
  (cvFiles.length?'<div class="vault-list">'+cvFiles.map(f=>'<article class="vault-row"><div class="company-icon">'+esc(f.type)+'</div><div class="vault-info"><h3>'+esc(f.name)+'</h3><div class="meta">'+AjuaVault.formatBytes(f.size)+' · '+(f.reviewedText?'Reviewed text: '+AjuaVault.formatBytes(AjuaVault.bytes(f.reviewedText)):'No reviewed text')+'</div>'+(cvPrimary===f.id?tag('Primary text (local draft)'):'')+(state.selectedCv===f.id?tag('Selected for search'):'')+'</div><div class="vault-actions">'+button('Review text','data-vault-edit="'+esc(f.id)+'"','secondary')+button('Use for search','data-vault-select="'+esc(f.id)+'" '+(!f.reviewedText?'disabled':''),'secondary')+(f.reviewedText&&cvPrimary!==f.id?button('Set primary','data-vault-primary="'+esc(f.id)+'"','secondary'):'')+button('Download','data-vault-download="'+esc(f.id)+'"','secondary')+button('Remove','data-vault-remove="'+esc(f.id)+'"','danger')+'</div></article>').join('')+'</div>':'<div class="empty">'+esc(t('No resumes saved to this workspace.'))+'</div>');
}
async function loadVault(){
  if(!vault)return;const seq=++loadSeq,owner=workspace,activeVault=vault;
  try{const {files,primary}=await activeVault.inspect();if(seq!==loadSeq||workspace!==owner)return;cvFiles=files;cvPrimary=primary;
    if($('#vault-body'))$('#vault-body').innerHTML=vaultMarkup();
    const sb=$('[data-demo-action="primary"]');if(sb)sb.disabled=!cvPrimary||!demoState().snapshot||demoState().busy;
    if($('#vault-summary'))$('#vault-summary').innerHTML='<div class="quota-number">'+AjuaVault.formatBytes(files.reduce((n,f)=>n+f.size+AjuaVault.bytes(f.reviewedText),0))+' <small>local resume data</small></div><div class="checkrow">'+files.length+' original file(s)</div><div class="checkrow">'+(primary?'1 primary text selected':'No primary selected')+'</div>';
    if(page==='jobs'||page==='saved')render();
  }catch(e){if(workspace!==owner)return;for(const x of ['#vault-body','#vault-summary'])if($(x))$(x).textContent='Device vault unavailable: '+e.message;}
}
function storagePage(){
  if(workspace==='cloud'){
    return heading('Storage & privacy','Cloud workspace quota and device resume vault.')+
    '<section class="panel"><h2>'+esc(t('Cloud quota'))+'</h2><p>'+(cloudWorkspace?('Used: <b>'+esc(cloudWorkspace.quota_used_bytes)+' / '+esc(cloudWorkspace.quota_limit_bytes)+' bytes</b> · Profile revision '+esc(cloudWorkspace.profile_revision)+' · Primary text revision '+esc(cloudWorkspace.primary_resume_revision)) :t('Loading cloud workspace…'))+'</p><p>'+esc(t('Your profile, primary reviewed text, saved jobs and tracked applications are in the cloud. Original CV files stay on this device.'))+'</p></section>'+
    '<section class="panel"><h2>'+esc(t('Your data'))+'</h2><p>'+esc(t('Download a JSON copy of your cloud data: profile, primary reviewed text, saved jobs and tracked applications. Original CV files stay on this device and are not included.'))+'</p><div class="actions"><button type="button" class="btn" data-export-cloud="1">'+esc(t('Export my cloud data'))+'</button>'+'</div><p class="muted">'+esc(t('Account deletion is handled by support for now: email us from your account address and we will delete your cloud workspace.'))+'</p><div class="actions"><a class="btn danger" href="mailto:ajuagroup.ag@gmail.com?subject='+encodeURIComponent('AJUA Careers AI — delete my account')+'&body='+encodeURIComponent('Please delete my AJUA Careers AI account and cloud workspace. I am writing from my account email address.')+'">'+esc(t('Request account deletion by email'))+'</a></div></section>'+
    '<section class="panel"><h2>'+esc(t('Device resume vault'))+'</h2><div id="vault-summary">'+esc(t('Loading…'))+'</div>'+nav('profile','Manage resumes','secondary')+backupActions('resumes')+'</section>';
  }
  return heading('Storage & privacy','Persistent localhost SQLite and browser device vault.')+notice('Demo only. Local SQLite is NOT Supabase or real cloud. Migration copies are stored in this browser.')+'<section class="panel"><h2>'+esc(t('Device resume vault'))+'</h2><div id="vault-summary">'+esc(t('Loading…'))+'</div>'+nav('profile','Manage resumes','secondary')+backupActions('resumes')+'</section>'+demoPanel(true);
}
function agentsPage(){
  if(workspace==='cloud'){
    // V0.19 Connectors-style page: Available / Connected tabs, one card
    // per AI agent, Connect opens that agent's own panel with two clearly
    // separated options (account connect = honest coming-soon, API key =
    // available now with step-by-step note under that same agent).
    const icons={gemini:'G',openai:'OA',claude:'C'};
    const isConnected=id=>!!(byo.status&&byo.status.providers[id]&&byo.status.providers[id].connected);
    const connectPanel=id=>{
      const P=window.AjuaByoAi.PROVIDERS[id];
      const st=byo.status&&byo.status.providers[id];
      const connected=isConnected(id);
      const isActive=activeAiId()===id;
      return '<div class="connect-panel" id="connect-panel-'+id+'" role="region" aria-label="'+esc(t('Connect'))+' '+esc(P.connectName)+'">'
        +'<div class="connect-option"><h4>'+esc(t('Option 1 — Connect account'))+'</h4>'
        +'<p>'+esc(t(P.accountConnect.note))+'</p>'
        +'<button type="button" class="btn secondary" disabled aria-disabled="true">'+esc(t(P.accountConnect.buttonLabel))+'</button></div>'
        +'<div class="connect-option"><h4>'+esc(t('Option 2 — Connect with API key'))+' <span class="connect-badge">'+esc(t('Available now'))+'</span></h4>'
        +'<p>'+esc(t(P.billingNote))+'</p>'
        +'<p><a class="btn secondary connect-official" href="'+esc(P.officialKeyUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(t(P.officialKeyLabel))+' \u2197</a></p>'
        +'<p class="connect-steps-title">'+esc(t('How to connect your {name} API key, step by step:',{name:P.label}))+'</p>'
        +'<ol class="connect-steps">'+P.apiKeySteps.map(step=>'<li>'+esc(t(step))+'</li>').join('')+'</ol>'
        +'<form class="byo-form" data-provider="'+id+'">'
        +'<div class="field"><label for="byo-key-'+id+'">'+esc(P.label)+' API key</label><input id="byo-key-'+id+'" name="apiKey" type="password" autocomplete="off" placeholder="'+esc(t(connected?'Key saved on this device — paste to replace':P.keyHint))+'"></div>'
        +'<div class="field"><label for="byo-model-'+id+'">'+esc(t('Model'))+'</label><input id="byo-model-'+id+'" name="model" type="text" value="'+esc(st?st.model:P.defaultModel)+'"></div>'
        +'<div class="actions"><button type="submit" class="btn">'+esc(t(connected?'Connect & save':'Connect'))+'</button></div></form>'
        +(connected?'<div class="actions">'
          +(isActive?'':'<button type="button" class="btn secondary" data-byo-use="'+id+'">'+esc(t('Use this AI'))+'</button>')
          +'<button type="button" class="btn secondary" data-byo-test="'+id+'">'+esc(t('Test connection'))+'</button>'
          +'<button type="button" class="btn danger" data-byo-remove="'+id+'">'+esc(t('Remove key'))+'</button></div>':'')
        +'</div></div>';
    };
    const byoCard=id=>{
      const P=window.AjuaByoAi.PROVIDERS[id];
      const connected=isConnected(id);
      const isActive=activeAiId()===id;
      const open=byo.openPanel===id;
      const status=t(isActive?'✓ Connected · currently active':connected?'✓ Connected on this device':'Not connected');
      return '<article class="agent connector-card" data-connector="'+id+'" data-connected="'+connected+'">'
        +'<div class="connector-head"><div class="company-icon">'+esc(icons[id])+'</div>'
        +'<div><h3>'+esc(P.connectName)+'</h3><p class="connector-status"><b>'+esc(status)+'</b></p></div></div>'
        +'<p>'+esc(t(P.description))+'</p>'
        +'<div class="actions"><button type="button" class="btn'+(connected?' secondary':'')+'" data-connect-open="'+id+'" aria-expanded="'+open+'" aria-controls="connect-panel-'+id+'">'
        +esc(t(connected?(open?'Hide connection':'Manage connection'):(open?'Hide connect options':'Connect')))+'</button></div>'
        +(open?connectPanel(id):'')
        +'</article>';
    };
    const ajuaCard='<article class="agent connector-card" data-connector="ajua" data-connected="true">'
      +'<div class="connector-head"><div class="company-icon">AJ</div>'
      +'<div><h3>AJUA AI (Gemini)</h3><p class="connector-status"><b>'+esc(t(activeAiId()?'✓ Connected · available':'✓ Connected · currently active'))+'</b></p></div></div>'
      +'<p>'+esc(t('Built in, free tier (up to 20 AI requests per hour) through our secure server gateway — no key needed. Drafts your CV summary, explains job matches, and suggests searches.'))+'</p>'
      +'<div class="actions"><button type="button" class="btn" data-ai-draft="1">'+esc(t('AI draft from my profile'))+'</button>'+nav('jobs','Ask your AI / Explain a match','secondary')
      +(activeAiId()?'<button type="button" class="btn secondary" data-byo-use="builtin">'+esc(t('Use AJUA AI'))+'</button>':'')+'</div></article>';
    // Meta AI has no connect-for-third-party-apps today, so it is listed
    // honestly as coming soon only; it is not a working provider.
    const metaCard='<article class="agent connector-card" data-connector="meta" data-connected="false">'
      +'<div class="connector-head"><div class="company-icon">M</div>'
      +'<div><h3>Meta AI</h3><p class="connector-status"><b>'+esc(t('Coming soon'))+'</b></p></div></div>'
      +'<p>'+esc(t('Meta AI cannot be connected to third-party apps like this one yet. We will add it here if Meta opens a supported way to connect.'))+'</p>'
      +'<div class="actions"><button type="button" class="btn secondary" disabled aria-disabled="true">'+esc(t('Connect — coming soon'))+'</button>'+'</div></article>';
    const sessionWarning=byo.status&&!byo.status.persistent
      ?notice('This browser cannot store keys safely (IndexedDB/WebCrypto unavailable), so a connected key will work only until you close this tab. It is never saved in plaintext.')
      :'';
    let connectors;
    if(window.AjuaByoAi){
      const ids=['gemini','openai','claude'];
      const availableCards=ids.filter(id=>!isConnected(id)).map(byoCard).join('')+metaCard;
      const connectedCards=ajuaCard+ids.filter(isConnected).map(byoCard).join('');
      const availableCount=ids.filter(id=>!isConnected(id)).length+1;
      const connectedCount=1+ids.filter(isConnected).length;
      const tab=(filter,label,count)=>'<button type="button" class="connector-tab'+(byo.filter===filter?' active':'')+'" data-connect-filter="'+filter+'" aria-pressed="'+(byo.filter===filter)+'">'+esc(t(label))+' ('+count+')</button>';
      connectors='<div class="connector-tabs" role="group" aria-label="'+esc(t('AI agents'))+'">'
        +tab('available','Available',availableCount)+tab('connected','Connected',connectedCount)+'</div>'
        +notice('Tap Connect on an AI agent to see its options: connect account (coming soon where the provider does not allow it yet) or connect with your own API key (available now, with step-by-step instructions under that agent). Your key stays on this device, encrypted; it is never sent to our servers (Supabase) and never saved in plaintext. Calls go directly from your browser to the provider, and provider billing is yours.')
        +sessionWarning
        +(byo.filter==='connected'
          ?'<div class="agentgrid connector-grid">'+connectedCards+'</div>'
          :(availableCount>1
            ?'<div class="agentgrid connector-grid">'+availableCards+'</div>'
            :'<div class="empty">'+esc(t('All connectable AI agents are connected. Open the Connected tab to manage them.'))+'</div><div class="agentgrid connector-grid">'+metaCard+'</div>'));
    }else{
      connectors=notice('Connecting your own AI is unavailable in this browser.')+'<div class="agentgrid connector-grid">'+ajuaCard+'</div>';
    }
    return heading('AI agents','Connect your AI agents here, or use the built-in AJUA AI, for job search help, CV drafting and match explanations.')+
     notice(t('Using: {name}. AI uses only your saved profile facts and never invents skills or job listings; review every output before using it.',{name:activeAiLabel()}))+
     connectors+
     '<section class="panel"><h2>'+esc(t('How to use'))+'</h2><p>'+esc(t('1. Tap Connect on Gemini, ChatGPT / OpenAI or Claude and follow the step-by-step note under that agent, then tap “Use this AI”. 2. On Find jobs, describe what you want in “Ask your AI” (any language) and tap a suggestion to search real listings. 3. Use “AI draft from my profile” here or on the profile page. 4. On any live job, tap “Explain match”.'))+'</p></section>';
  }
  return heading('AI agents','Local configuration and mock connection testing.')+notice('No provider credentials, endpoints, messages or requests. Connection test simulates a deterministic response only.')+
   '<div class="agentgrid">'+providers.map(([n,i])=>{const a=state.agents.find(x=>x.name===n);return '<article class="agent"><div class="company-icon">'+esc(i)+'</div><h3>'+esc(n)+'</h3><p>'+esc(a?.tested?'Mock test passed; not connected':a?'Local configuration saved; no live connection':'Not configured')+'</p><div class="actions">'+button(a?'Edit':'Configure','data-agent="'+esc(n)+'"','secondary')+(a?button('Mock test','data-agent-test="'+esc(n)+'"','secondary')+button('Revoke','data-agent-revoke="'+esc(n)+'"','danger'):'')+'</div></article>';}).join('')+'</div>';
}

function interviewPage(){
  const I=window.AjuaInterview;
  if(!I)return heading('Interview preparation','Practice interview questions for your job.')+notice('Interview questions are unavailable in this browser.');
  const locale=globalThis.AjuaI18n?globalThis.AjuaI18n.getLocale():'en';
  const lang=locale; // category labels exist in en/ta/hi/ur; question text falls back to English for hi/ur
  const tradeOptions=I.TRADES.map(x=>[x.id,x.label[lang]||x.label.en]);
  const levelOptions=I.LEVELS.map(x=>[x.id,x.label[lang]||x.label.en]);
  const questions=I.questionsFor(interviewUI.trade,interviewUI.level);
  const idx=Math.min(interviewUI.index,questions.length-1);
  const q=questions[idx];
  const qText=q?(q.q[lang]||q.q.en):'';
  const guide=q?(q.guide[lang]||q.guide.en):'';
  let feedback='';
  if(interviewUI.status==='loading')feedback='<p class="muted">'+esc(t('Getting feedback…'))+'</p>';
  else if(interviewUI.status==='error')feedback=notice(interviewUI.error);
  else if(interviewUI.feedback)feedback='<div class="panel" style="white-space:pre-wrap">'+esc(interviewUI.feedback)+'</div>';
  const list=questions.map((item,i)=>'<article class="panel compact-panel"><h3>'+(i+1)+'. '+esc(item.q[lang]||item.q.en)+'</h3>'
    +'<details><summary>'+esc(t('Answer guidance'))+'</summary><p>'+esc(item.guide[lang]||item.guide.en)+'</p></details>'
    +'<div class="actions"><button type="button" class="btn secondary" data-interview-pick="'+i+'">'+esc(t('Practice this question'))+'</button></div></article>').join('');
  return heading('Interview preparation','Practice interview questions for your job.')
    +'<section class="panel"><form id="interviewform" class="toolbar">'
    +select('interviewTrade','Choose your job type',tradeOptions,interviewUI.trade)
    +select('interviewLevel','Experience level',levelOptions,interviewUI.level)
    +submit('Show questions')+'</form>'
    +'<p class="muted">'+esc(t('{n} questions for this level',{n:questions.length}))+'</p>'
    +(locale==='hi'||locale==='ur'?notice('Questions are in English and Tamil. Hindi and Urdu question text is coming later; the buttons and guidance headings are in your language.'):'')
    +'</section>'
    +(q?'<section class="panel"><h2>'+esc(t('Practice with AI'))+'</h2>'
      +'<p class="muted">'+esc(t('Question {n} of {total}',{n:idx+1,total:questions.length}))+'</p>'
      +'<h3>'+esc(qText)+'</h3>'
      +'<details><summary>'+esc(t('Answer guidance'))+'</summary><p>'+esc(guide)+'</p></details>'
      +'<form id="interviewpracticeform">'+area('interviewAnswer','Your answer',interviewUI.answer,5)
      +'<p class="muted">'+esc(t('AI feedback uses only your answer and saved profile facts. It never invents your experience.'))+'</p>'
      +'<div class="actions">'+submit('Get AI feedback')
      +'<button type="button" class="btn secondary" data-interview-next="1">'+esc(t('Next question'))+'</button></div></form>'
      +feedback+'</section>':'')
    +'<section class="panel"><h2>'+esc(t('Self-check checklist'))+'</h2><ul class="safety-list">'
    +I.selfCheckList().map(i=>'<li>'+esc(t(i))+'</li>').join('')+'</ul></section>'
    +'<section class="panel"><h2>'+esc(t('All questions'))+'</h2><div class="company-grid">'+list+'</div></section>';
}
function preferencesPage(){
  const p=state.prefs;
  return heading('Preferences','Your search and application preferences. Nothing is ever sent automatically.')+'<form class="panel" id="prefs">'+select('mode','Application mode',[['search','Search only'],['draft','Match & draft'],['review','Review before apply'],['auto','Auto apply — not available (you always send yourself)']],p.mode)+field('location','Preferred job location',p.location)+field('salary','Preferred salary / currency',p.salary)+select('language','Language preference',[['en','English'],['ta','தமிழ்'],['hi','हिन्दी'],['ur','اردو']],globalThis.AjuaI18n?globalThis.AjuaI18n.getLocale():p.language)+ '<label class="checkrow"><input type="checkbox" name="daily" '+(p.daily?'checked':'')+'> '+esc(t('Daily summary preference (saved only; notifications are not sent yet)'))+'</label>'+submit('Save preferences')+'</form>';
}
function accountPage(){
  const session=cloudSession();
  return heading('Account & settings', session&&session.user?('Signed in as '+session.user.email):'Sign in with your verified email to use your cloud workspace.')+'<section class="panel"><h2>'+esc(t('Cloud account'))+'</h2><p>'+(session&&session.user?('Signed in as <b>'+esc(session.user.email)+'</b>. Profile and primary reviewed text sync to your cloud workspace. Original CV files stay on this device.'):t('Email sign-in with confirmation. Your profile and primary reviewed text sync to your cloud workspace; original CV files stay on this device.'))+'</p>'+(session?'':'<p>Use the <b>Sign in</b> button at the top right.</p>')+'</section>'+(session?'<section class="panel"><h2>'+esc(t('Devices'))+'</h2>'+((cloudWorkspace&&cloudWorkspace.devices&&cloudWorkspace.devices.length)?cloudWorkspace.devices.map(dv=>'<div class="checkrow">'+esc(dv.device_id)+' · '+(dv.revoked?'revoked':(dv.online?'online':'offline'))+(dv.revoked?'':' <button type="button" class="btn secondary" data-revoke-device="'+esc(dv.device_id)+'">Revoke</button>')+'</div>').join(''):'<p>'+esc(t('No devices loaded yet.'))+'</p>')+'<div class="actions"><button type="button" class="btn secondary" data-cloud-signout="1">'+esc(t('Sign out'))+'</button>'+'</div></section>':'')+(session?'':'<section class="panel"><h2>Public fictional demo selectors</h2>')+(session?'':'<p>Anyone on this machine may choose either fixed label. These labels are NOT credentials, verified identities or production authentication.</p><div class="actions">'+button('Demo Candidate A','data-workspace="demo-a"')+button('Demo Candidate B','data-workspace="demo-b"')+button('Browse as guest','data-workspace="guest"','secondary')+'</div></section><section class="panel vault-panel"><h2>Guest preview and demo workspaces</h2><p>Guest preview and the two demo workspaces use fictional examples stored only in this browser. Sign in with a verified email for live jobs, real company search, cloud sync and AI drafting.</p></section>');
}
function adminPage(){
  return heading('Demo operations','Read-only local simulation metrics.')+notice('Not an admin login. Only counters and non-content events for the selected local draft; no unrestricted access to other workspace data.')+
   '<div class="stats">'+[['Manual jobs',state.jobs.length],['Company records',state.companies.length],['Applications',state.applications.length],['Mock agents',state.agents.length]].map(([k,v])=>'<div class="stat"><span>'+esc(k)+'</span><strong>'+v+'</strong></div>').join('')+'</div><section class="panel"><h2>Local operational events</h2>'+ (state.events.length?'<div class="tablewrap"><table><thead><tr><th>Action</th><th>Local timestamp</th></tr></thead><tbody>'+state.events.map(e=>'<tr><td>'+esc(e.kind)+'</td><td>'+esc(e.at)+'</td></tr>').join('')+'</tbody></table></div>':'<p>No local events yet.</p>')+'</section>';
}
function render(){
  if(workspace==='cloud'&&byo.status===null&&!byo.loading)loadByoStatus();
  const allowed=!canWork()?pages.filter(x=>['dashboard','jobs','interview'].includes(x[0]))
    :workspace==='cloud'?pages.filter(x=>x[0]!=='admin'):pages;
  $('#nav').innerHTML='<div class="nav-caption">'+esc(t('Workspace'))+'</div>'+allowed.map(([p,i,label])=>'<button type="button" class="nav-button '+(page===p?'active':'')+'" data-page="'+p+'"'+(page===p?' aria-current="page"':'')+'><span class="nav-icon" aria-hidden="true">'+i+'</span>'+esc(t(label))+'</button>').join('');
  $('#crumb').textContent=t(pages.find(x=>x[0]===page)?.[2]||'Account');
  $('#workspace-label').textContent=workspaceLabel();
  $('.authbtn').textContent=t(cloudSession()?'Cloud account':'Sign in');
  const renderers={dashboard,jobs:jobsPage,saved:jobsPage,companies:companiesPage,applications:applicationsPage,profile:profilePage,interview:interviewPage,storage:storagePage,agents:agentsPage,settings:preferencesPage,account:accountPage,admin:adminPage};
  $('#content').innerHTML=!canWork()&&!['dashboard','jobs','interview','account'].includes(page)?gate():(renderers[page]||dashboard)();
  if(['demo-a','demo-b'].includes(workspace)&&['profile','saved','companies','applications','agents','settings'].includes(page))$('#content').innerHTML+=demoPanel(false);
  if(canWork()&&['profile','storage'].includes(page))loadVault();
}
function jobForm(id){
  const j=state.jobs.find(x=>x.id===id)||{};
  modal('<h2>'+esc(id?'Edit job':'Add job')+'</h2><form id="jobform"><input type="hidden" name="recordId" value="'+esc(id||'')+'">'+field('title','Job title',j.title,'text','required maxlength="200"')+field('company','Company',j.company,'text','required maxlength="200"')+field('location','Country / city',j.location,'text','required maxlength="200"')+field('url','Job link (optional)',j.url,'url')+field('source','Source / evidence URL (optional)',j.source,'url')+field('posted','Posted date',j.posted,'date')+select('category','Industry',['Healthcare','Logistics','Retail','Hospitality','IT','Education','Finance','Security','Cleaning','MEP','Civil','Fit-out','Consulting','Other'],j.category||'Other')+select('type','Employment type',['Full-time','Part-time','Contract'],j.type||'Full-time')+select('workMode','Work mode',['On-site','Hybrid','Remote'],j.workMode||'On-site')+select('status','Listing status',['Unverified','Expired'],j.status||'Unverified')+field('salary','Advertised salary / currency',j.salary)+field('skills','Required skills (comma-separated)',(j.skills||[]).join(', '))+area('desc','Description / notes',j.desc)+'<div class="actions">'+close+submit('Save job')+'</div></form>');
}
function companyForm(id){
  const c=state.companies.find(x=>x.id===id)||{};
  modal('<h2>'+esc(id?'Edit company':'Add company')+'</h2><form id="companyform"><input type="hidden" name="recordId" value="'+esc(id||'')+'">'+field('name','Company name',c.name,'text','required')+field('location','Location',c.location,'text','required')+field('industry','Industry',c.industry)+field('website','Official website',c.website,'url')+field('hrEmail','Published HR / recruitment email',c.hrEmail,'email')+field('careerEmail','Career email',c.careerEmail,'email')+field('careersUrl','Careers page',c.careersUrl,'url')+field('mainEmail','General corporate email',c.mainEmail,'email')+field('phone','Phone (optional)',c.phone,'tel')+field('source','Evidence URL',c.source,'url')+'<div class="actions">'+close+submit('Save company')+'</div></form>');
}
function viewJob(j){
  const m=canWork()?C.skillMatch(j,selectedText()):null;
  modal('<h2>'+esc(j.title)+'</h2><p>'+esc(j.company)+' · '+esc(j.location)+'</p>'+notice(j.sample?'Fictional example — not a real vacancy.':'Manually recorded / unverified. No source check has been performed.')+'<p>'+esc(j.desc)+'</p><div class="tags">'+tag(j.status||'Unverified')+tag(j.workMode||'Not specified')+'</div><p>Posted: '+esc(j.posted||'Not provided')+' · Salary: '+esc(j.salary||'Not provided')+'</p>'+(j.url?'<p>Original link (recorded, not opened): '+esc(j.url)+'</p>':'')+(j.source?'<p>Evidence: '+esc(j.source)+'</p>':'')+(m&&m.score!==null?'<section class="panel compact-panel"><h3>Local keyword match: '+m.score+'%</h3><p>Matched: '+esc(m.matched.join(', ')||'None')+'</p><p>Missing: '+esc(m.missing.join(', ')||'None')+'</p><small>'+esc(m.method)+'</small></section>':'')+'<div class="actions">'+close+(canWork()?button('Prepare application','data-track="'+esc(j.id)+'"')+button('Hide','data-hide="'+esc(j.id)+'"','secondary')+(j.sample?'':button('Edit','data-edit-job="'+esc(j.id)+'"','secondary')+button('Remove','data-remove-job="'+esc(j.id)+'"','danger')):'')+'</div>');
}
// Fingerprints are local change detectors, not authentication. No file data is sent.
function skillsSource(f,includeProfile=false){
  return f?'Skills source: '+f.name+(includeProfile?' + profile skills (opted in)':' only'):'Skills source: profile skills (no CV selected)';
}
const decisionKeys=['destination','subject','body','cvId'];
const sameFields=(x,y,keys=decisionKeys)=>keys.every(k=>String(x[k]??'')===String(y[k]??''));
function sameEditor(a){
  const form=$('#appform');
  if(!form)return;
  const v=Object.fromEntries(new FormData(form));
  if(v.recordId!==a.id || !sameFields(v,a,[...decisionKeys,'notes','followup']) || (v.reviewed==='on')!==a.reviewed)
    throw new Error('Unsaved edits. Save the draft, reopen it and review the saved content first.');
}
function currentJob(a){
  const job=all().find(j=>j.id===a.id);
  if(!job||job.status==='Expired'||C.canonicalJob(job)!==a.jobKey)
    throw new Error('This job is unavailable, expired or changed. Review the listing again.');
  return job;
}
async function reviewDigest(a,active){
  const job=currentJob(a);
  const parts=[workspace,a.id,a.jobKey,job.title,job.company,...decisionKeys.map(k=>a[k]||'')];
  if(a.cvId){
    const f=await active.get(a.cvId);
    if(!f?.blob || f.id!==a.cvId || f.size!==f.blob.size || !f.reviewedText?.trim())
      throw new Error('Selected original or reviewed text unavailable. Choose a reviewed file and review again.');
    const hash=await crypto.subtle.digest('SHA-256',await f.blob.arrayBuffer());
    parts.push(f.name,f.size,f.type,f.reviewedText,Array.from(new Uint8Array(hash)));
  }
  return AjuaDemo.sha256(JSON.stringify(parts));
}
function resetApproval(a){
  return {...a,status:'Draft',reviewed:false,reviewDigest:null,approvalDigest:null};
}
async function decideApplication(id,next){
  const a=findApp(id),active=vault,editor=$('#appform');
  const approving=next==='Approved',simulating=next==='Simulated submitted';
  let digest=null;
  if(approving||simulating){
    checkWorkspaceCopy();sameEditor(a);
    if(!['review','auto'].includes(state.prefs.mode))throw new Error('Review mode is required for mock approval.');
    if(!a.reviewed||a.status!==(approving?'Draft':'Approved'))throw new Error('Save a reviewed draft first.');
    try{
      if(simulating&&(!a.destination.endsWith('.invalid')||!C.validEmail(a.destination)))
        throw new Error('Simulation requires a fictional .invalid email destination.');
      digest=await reviewDigest(a,active);
      if(!digest||digest!==a.reviewDigest||(simulating&&digest!==a.approvalDigest))
        throw new Error('Saved details or original changed. Review the draft and file again.');
    }catch(err){
      if(active!==vault||!state.applications.includes(a))return;
      mutate(n=>{n.applications=n.applications.map(x=>x.id===id?resetApproval(x):x);log(n,'Mock review invalidated');});
      if(editor===$('#appform')&&$('#modal').open)appForm(findApp(id));
      render();throw err;
    }
    if(active!==vault||!state.applications.includes(a)||editor!==$('#appform')||!$('#modal').open)return;
    sameEditor(a);
  }
  let updated=C.transition(a,next);
  if(approving)updated.approvalDigest=digest;
  else if(next==='Draft')updated=resetApproval(updated);
  else updated.approvalDigest=null;
  mutate(n=>{n.applications=n.applications.map(x=>x.id===id?updated:x);log(n,'Application state: '+next);});
  appForm(findApp(id));render();
}
async function prepareApplication(j){
  const active=vault,prior=state,selection=state.selectedCv||cvPrimary;
  const snapshot=await active.inspect();
  if(active!==vault||state!==prior)return;
  const id=state.selectedCv||snapshot.primary||'';
  if((selection||'')!==id)throw new Error('Primary changed. Refresh the vault and review the matching source.');
  const f=snapshot.files.find(x=>x.id===id);
  if(id&&(!f?.reviewedText?.trim()||f.reviewedText!==cvFiles.find(x=>x.id===id)?.reviewedText))
    throw new Error('Selected reviewed text changed or unavailable. Reopen Resume & profile before preparing.');
  const draft=C.makeDraft(j,state.profile,f?.reviewedText||'');
  const a={id:j.id,jobKey:C.canonicalJob(j),title:j.title,company:j.company,status:'Draft',
    subject:draft.subject,body:draft.body,destination:j.sample?'recruitment@example.invalid':j.url||'',
    cvId:id,skillsSource:skillsSource(f),reviewed:false,simulation:Boolean(j.sample),
    sourceKind:j.sample?'fictional':'manual',notes:''};
  mutate(n=>{n.applications.push(a);log(n,'Draft prepared locally');});appForm(a);
}
let draftPreview=null;
async function rebuildPreview(id,includeProfile){
  const a=findApp(id),form=$('#appform'),active=vault;
  if(!form||!['Draft','Approved'].includes(a.status))return;
  const cvId=form.elements.cvId.value,previous=form.elements.body.value;
  const f=cvId?await active.get(cvId):null;
  if(form!==$('#appform')||!$('#modal').open||active!==vault||cvId!==form.elements.cvId.value||previous!==form.elements.body.value)return;
  if(cvId&&!f?.reviewedText?.trim())throw new Error('Review the selected CV in the vault first.');
  if(includeProfile&&!f)throw new Error('Choose a reviewed CV first. Without a CV, the profile is already the source.');
  const j=currentJob(a);
  if(!confirm((includeProfile?'Include matching profile skills alongside this CV for this draft only? ':'')+
      'Replace the draft message preview using '+(f?f.name:'profile skills')+'? Save explicitly to keep the change.'))return;
  const draft=C.makeDraft(j,state.profile,f?.reviewedText||'',{includeProfile});
  draftPreview={id,cvId,label:skillsSource(f,includeProfile)};
  form.elements.body.value=draft.body;
  form.elements.reviewed.checked=false;
  $('#draft-source').textContent=draftPreview.label+' · Save and review again.';
}
async function saveApplication(v){
  const a=findApp(v.recordId),active=vault,editor=$('#appform');
  const fields=Object.fromEntries([...decisionKeys,'followup','notes'].map(k=>[k,v[k]||'']));
  const changed=!sameFields(a,fields);
  if(changed&&!['Planned','Draft','Approved'].includes(a.status))
    throw new Error('Submitted or closed records cannot change draft content. Update notes only.');
  const preview=draftPreview?.id===a.id&&draftPreview.cvId===fields.cvId?draftPreview:null;
  if(a.cvId!==fields.cvId&&!preview&&a.body===fields.body)
    throw new Error('The original changed. Rebuild the message or edit it for the chosen original first.');
  let updated={...a,...fields};
  if(preview)updated.skillsSource=preview.label;
  else if(a.body!==fields.body||a.cvId!==fields.cvId)updated.skillsSource='Manually edited. Verify all skills and the selected file.';
  const needsReview=changed||!!preview;
  if(['Planned','Draft','Approved'].includes(a.status)){
    if(needsReview||v.reviewed!=='on')updated=resetApproval(updated);
    else{
      const digest=await reviewDigest(updated,active);
      if(active!==vault||editor!==$('#appform')||!state.applications.includes(a))return;
      if(editor){
        if(!$('#modal').open)return;
        const live=Object.fromEntries(new FormData(editor));
        if(!sameFields(live,v,[...decisionKeys,'notes','followup','reviewed']))
          throw new Error('The form changed while checking the original. Review and save again.');
      }
      if(a.status==='Approved'&&a.approvalDigest!==digest)updated=resetApproval(updated);
      else updated={...updated,reviewed:true,reviewDigest:digest,status:a.status==='Approved'?'Approved':'Draft'};
    }
  }
  mutate(n=>{n.applications=n.applications.map(x=>x.id===a.id?updated:x);log(n,'Application details saved locally');});
  endModal();toast(needsReview||a.status==='Approved'&&updated.status==='Draft'?'Changes saved. Reopen the draft and review again.':'Draft saved. No send.');
}
function appForm(a){
  draftPreview=null;
  const choices=(C.transitions[a.status]||[]).filter(x=>x!=='Approved'&&x!=='Simulated submitted'&&(x!=='Applied'||a.sourceKind!=='fictional'));
  const cvs=[['','No original selected'],...cvFiles.map(f=>[f.id,f.name])];
  if(a.cvId&&!cvFiles.some(f=>f.id===a.cvId))cvs.push([a.cvId,'Unavailable original — choose again']);
  const rebuild=['Approved','Draft'].includes(a.status)?'<div class="actions">'+button('Rebuild from selection','data-rebuild="'+esc(a.id)+'"','secondary')+
    button('Rebuild with profile skills','data-rebuild="'+esc(a.id)+'" data-profile-skills="yes"','secondary')+'</div>':'';
  modal('<h2>Application review</h2><p>'+esc(a.title)+' · '+esc(a.company)+'</p>'+notice('Draft only. No outbound message, email, portal submission or attachment transfer. Mock submission uses only a fictional destination ending in .invalid.')+
    '<p id="draft-source" class="notice">'+esc(a.skillsSource||'Review the source of the saved message.')+'</p>'+
    '<form id="appform"><input type="hidden" name="recordId" value="'+esc(a.id)+'">'+field('destination','Destination (record only)',a.destination)+field('subject','Subject',a.subject)+area('body','Draft message',a.body,7)+select('cvId','Available device original',cvs,a.cvId||'')+rebuild+field('followup','Follow-up date',a.followup,'date')+area('notes','Interview / application notes',a.notes,3)+'<label class="checkrow"><input type="checkbox" name="reviewed" '+(a.reviewed?'checked':'')+'> I reviewed the saved destination, message and file choice. Save changes first, then reopen to review.</label><div class="actions">'+close+submit('Save draft')+'</div></form><div class="actions">'+(a.status==='Draft'?button('Approve mock draft','data-approve="'+esc(a.id)+'"'):'')+(a.status==='Approved'?button('Simulate submission — no send','data-simulate="'+esc(a.id)+'"','secondary'):'')+choices.map(x=>button('Mark '+x,'data-transition="'+esc(a.id)+'" data-next="'+esc(x)+'"','secondary')).join('')+'</div><p>Current status: '+esc(a.status)+'</p>');
}
function agentForm(name){const a=state.agents.find(x=>x.name===name)||{};modal('<h2>'+esc(name)+' — mock configuration</h2><p>No credential, API key or real endpoint accepted.</p><form id="agentform"><input type="hidden" name="provider" value="'+esc(name)+'">'+field('model','Fictional model identifier',a.model||'demo-model')+select('purpose','Purpose',['Job search','Resume matching','Company research','Application drafting'],a.purpose||'Job search')+'<div class="actions">'+close+submit('Save mock configuration')+'</div></form>');}
function download(name,data,type){const url=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function requireWork(){if(!canWork())throw new Error('Choose a local workspace.');}
function findApp(id){const a=state.applications.find(x=>x.id===id);if(!a)throw new Error('Application not found.');return a;}
async function handleClick(e){

  const alertBtn=e.target.closest('[data-alert-save],[data-alert-check],[data-alert-notify],[data-alert-run],[data-alert-delete],[data-alert-seen]');
  if(alertBtn&&(alertBtn.dataset.alertSave||alertBtn.dataset.alertCheck||alertBtn.dataset.alertNotify||alertBtn.dataset.alertRun||alertBtn.dataset.alertDelete||alertBtn.dataset.alertSeen)){
    try{
      const st=alertStore();if(!st)throw new Error(t('Job alerts are unavailable in this browser.'));
      if(alertBtn.dataset.alertSave){
        const keyword=(liveJobs.query||'').trim();
        if(!keyword)throw new Error(t('Type a keyword first, then save the search.'));
        const before=st.list().length;
        const relatedBox=document.querySelector('#alert-related');
        st.save({keyword,location:liveJobs.location,locationMode:liveJobs.locationMode,
          includeRelated:relatedBox?relatedBox.checked:true});
        render();
        toast(st.list().length>before
          ?t('Search saved. We will check for new jobs when you open the app.')
          :t('That search is already saved.'));
        checkJobAlerts(false);
      }else if(alertBtn.dataset.alertCheck){
        await checkJobAlerts(true);
      }else if(alertBtn.dataset.alertNotify){
        if(!window.Notification)throw new Error(t('Notifications are not supported in this browser.'));
        const perm=await Notification.requestPermission();
        render();
        toast(perm==='granted'?t('Notifications on'):t('Notifications blocked in your browser settings.'));
      }else if(alertBtn.dataset.alertRun){
        const search=st.get(alertBtn.dataset.alertRun);
        if(search)await searchLiveJobs(search.keyword,search.location,search.locationMode);
      }else if(alertBtn.dataset.alertDelete){
        st.remove(alertBtn.dataset.alertDelete);render();toast(t('Saved search deleted.'));
      }else if(alertBtn.dataset.alertSeen){
        st.markSeen(alertBtn.dataset.alertSeen);render();
      }
    }catch(err){toast(err.message||'Action failed.');}
    return;
  }
  const interviewBtn=e.target.closest('[data-interview-next],[data-interview-pick]');
  if(interviewBtn&&(interviewBtn.dataset.interviewNext||interviewBtn.dataset.interviewPick!==undefined&&interviewBtn.dataset.interviewPick!=='')){
    const I=window.AjuaInterview;
    const total=I?I.questionsFor(interviewUI.trade,interviewUI.level).length:0;
    if(interviewBtn.dataset.interviewNext)interviewUI.index=total?(interviewUI.index+1)%total:0;
    else interviewUI.index=Number(interviewBtn.dataset.interviewPick)||0;
    interviewUI.answer='';interviewUI.feedback='';interviewUI.status='idle';interviewUI.error='';
    render();return;
  }
  const applyLiveBtn=e.target.closest('[data-apply-live]');
  if(applyLiveBtn&&applyLiveBtn.dataset.applyLive){
    const j=liveJobs.items.find(x=>x.id===applyLiveBtn.dataset.applyLive)
      ||cloudData.saved.find(x=>x.id===applyLiveBtn.dataset.applyLive);
    if(!j){toast(t('Listing no longer loaded. Search again.'));return;}
    openApplyPack({company:j.company,role:j.title,to:listingEmail(j),listingUrl:j.url||'',trackId:j.id});
    return;
  }
  const scamBtn=e.target.closest('[data-scam-check],[data-safety]');
  if(scamBtn&&(scamBtn.dataset.scamCheck||scamBtn.dataset.safety)){
    const job=scamBtn.dataset.scamCheck?liveJobs.items.find(x=>x.id===scamBtn.dataset.scamCheck):null;
    safetyModal(job);return;
  }
  const chipBtn=e.target.closest('[data-live-source]');if(chipBtn&&chipBtn.dataset.liveSource){liveJobs.sourceFilter=chipBtn.dataset.liveSource;render();return;}
  const filterBtn=e.target.closest('[data-connect-filter]');if(filterBtn&&filterBtn.dataset.connectFilter){byo.filter=filterBtn.dataset.connectFilter;byo.openPanel=null;render();return;}
  const connectBtn=e.target.closest('[data-connect-open]');if(connectBtn&&connectBtn.dataset.connectOpen){const cid=connectBtn.dataset.connectOpen;byo.openPanel=byo.openPanel===cid?null:cid;render();return;}
  const saveDirBtn=e.target.closest('[data-save-directory]');
  if(saveDirBtn&&saveDirBtn.dataset.saveDirectory!==undefined){
    const c=dirSearch.companies[Number(saveDirBtn.dataset.saveDirectory)];
    if(c){
      const place=[c.city,c.country].filter(Boolean).join(', ')||c.country||'Worldwide';
      const record=C.verifyCompany({id:uid(),name:c.name,location:place,industry:c.category,
        website:c.website||'',hrEmail:c.hrEmails[0]||'',careerEmail:'',careersUrl:'',
        mainEmail:c.companyEmails[0]||'',phone:c.phone||'',source:c.mapUrl||'',sample:false});
      if(state.companies.some(x=>C.companyKey(x)===C.companyKey(record))){toast('Already in your saved companies.');return;}
      mutate(n=>{n.companies.push(record);log(n,'Directory company saved');});
      render();toast('Saved '+c.name+' to your saved companies.');
    }
    return;
  }

  const draftBtn=e.target.closest('[data-apply-email],[data-apply-directory],[data-cover-letter],[data-copy-draft],[data-download-draft],[data-open-mailto],[data-download-pack],[data-share-pack],[data-mark-applied]');
  if(draftBtn&&['applyEmail','applyDirectory','coverLetter','copyDraft','downloadDraft','openMailto','downloadPack','sharePack','markApplied'].some(k=>draftBtn.dataset[k]!==undefined&&draftBtn.dataset[k]!=='')){
    try{
      const form=$('#emaildraftform');
      const readDraft=()=>({to:form?.elements.draftTo.value||'',subject:form?.elements.draftSubject.value||'',body:form?.elements.draftBody.value||''});
      if(draftBtn.dataset.applyEmail){
        const c=state.companies.find(x=>x.id===draftBtn.dataset.applyEmail);
        if(!c)throw new Error('Company not found.');
        openApplyPack({company:c.name,role:profileFacts().title,to:companyEmail(c),trackId:'company-'+c.id});
      }else if(draftBtn.dataset.applyDirectory!==undefined&&draftBtn.dataset.applyDirectory!==''){
        const c=dirSearch.companies[Number(draftBtn.dataset.applyDirectory)];
        if(!c)throw new Error('Company no longer loaded. Search again.');
        openApplyPack({company:c.name,role:profileFacts().title,
          to:(window.AjuaApplyPack?window.AjuaApplyPack.pickEmail(c):c.hrEmails[0]||c.companyEmails[0]||''),
          trackId:'company-'+c.name});
      }else if(draftBtn.dataset.coverLetter){
        const d=buildCoverLetter({role:profileFacts().title});
        emailDraftModal({title:'Cover letter draft',to:'',subject:d.subject,body:d.body});
      }else if(draftBtn.dataset.downloadPack){
        const d=readDraft();
        const cover=form?.elements.draftCover?form.elements.draftCover.value:'';
        const pack=applyPackState&&applyPackState.pack;
        const text=pack&&d.subject===pack.subject&&d.body===pack.body?pack.downloadText
          :('To: '+d.to+'\nSubject: '+d.subject+'\n\nEmail:\n'+d.body+'\n\nCover Letter:\n'+cover+'\n');
        download(pack?pack.filename:'apply-pack.txt',text,'text/plain;charset=utf-8');
        toast(t('Apply pack downloaded. Attach your CV before sending.'));
      }else if(draftBtn.dataset.sharePack){
        const d=readDraft();
        const share=window.AjuaAlerts?window.AjuaAlerts.shareLinks({title:d.subject,text:d.body,url:applyPackState?applyPackState.listingUrl:''}):null;
        if(share)window.open(share.whatsapp,'_blank','noopener');
        toast(t('Share text opened in WhatsApp. Nothing is sent automatically.'));
      }else if(draftBtn.dataset.markApplied){
        const meta=applyPackState||{};
        if(workspace==='cloud'){
          const item={id:'app-'+(meta.trackId||meta.company||'apply'),title:meta.role||profileFacts().title||'Job application',
            company:meta.company||'',url:meta.listingUrl||'',status:'Applied',
            date:new Date().toISOString().slice(0,10),notes:'Apply pack by email',source:'Apply pack',
            updatedAt:new Date().toISOString()};
          await persistCloudApplications([item,...cloudData.applications.filter(x=>x.id!==item.id)]);
        }else{
          mutate(n=>{n.applications=[{id:'app-'+(meta.trackId||uid()),title:meta.role||'Job application',
            company:meta.company||'',status:'Applied',date:new Date().toISOString().slice(0,10)},...n.applications];});
        }
        toast(t('Marked as applied. Good luck!'));
      }else if(draftBtn.dataset.copyDraft){
        const d=readDraft();
        const text=(d.subject?'Subject: '+d.subject+'\n\n':'')+d.body;
        if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(text);
        else{form.elements.draftBody.select();document.execCommand('copy');}
        toast('Draft copied. Paste it into your email and attach your CV.');
      }else if(draftBtn.dataset.downloadDraft){
        const d=readDraft();
        download('cover-letter.txt',(d.subject?'Subject: '+d.subject+'\n\n':'')+d.body,'text/plain;charset=utf-8');
        toast('Cover letter downloaded.');
      }else if(draftBtn.dataset.openMailto){
        const d=readDraft();
        if(!d.to||!C.validEmail(d.to))throw new Error('Enter a valid HR / company email first.');
        location.href='mailto:'+encodeURIComponent(d.to)+'?subject='+encodeURIComponent(d.subject)+'&body='+encodeURIComponent(d.body);
        toast('Opening your email app \u2014 review, attach your CV, then send it yourself.');
      }
    }catch(err){toast(err.message||'Action failed.');}
    return;
  }
  const curatedBtn=e.target.closest('[data-curated-tab]');
  if(curatedBtn&&curatedBtn.dataset.curatedTab){curatedTab=curatedBtn.dataset.curatedTab;render();return;}
  const companyBtn=e.target.closest('[data-company-jobs],[data-company-suggest]');
  if(companyBtn&&companyBtn.dataset.companySuggest){await searchLiveCompanies(companyBtn.dataset.companySuggest);return;}
  if(companyBtn&&companyBtn.dataset.companyJobs){
    const name=companyBtn.dataset.companyJobs;
    liveJobs.started=true;go('jobs');
    await searchLiveJobs(name,'','worldwide');
    return;
  }
  const cloudBtn=e.target.closest('[data-revoke-device],[data-cloud-signout],[data-sync-primary],[data-ai-draft],[data-explain-live],[data-save-live],[data-remove-saved-live],[data-track-live],[data-track-saved],[data-add-cloud-app],[data-edit-cloud-app],[data-delete-cloud-app],[data-export-cloud],[data-byo-use],[data-byo-test],[data-byo-remove],[data-ask-keyword],[data-ask-location],[data-ai-summary]');
  if(cloudBtn&&['revokeDevice','cloudSignout','syncPrimary','aiDraft','explainLive','saveLive','removeSavedLive','trackLive','trackSaved','addCloudApp','editCloudApp','deleteCloudApp','exportCloud','byoUse','byoTest','byoRemove','askKeyword','askLocation','aiSummary'].some(k=>cloudBtn.dataset[k])){
    try{
      const client=window.AjuaSupabaseAuth.createClient();
      if(cloudBtn.dataset.cloudSignout){await client.signOut();cloudWorkspace=null;switchWorkspace('guest');toast('Signed out.');return;}
      if(cloudBtn.dataset.revokeDevice){await client.revokeDevice(cloudBtn.dataset.revokeDevice);await loadCloudWorkspace();render();toast('Device revoked.');return;}
      if(cloudBtn.dataset.aiDraft){
        toast('Asking '+activeAiLabel()+'\u2026');
        const text=await runAiText('cv_draft',{profile:cloudWorkspace?cloudWorkspace.profile:state.profile,resumeText:selectedText()});
        modal('<h2>AI draft</h2><p>Using: '+esc(activeAiLabel())+'. Review before using. Built only from your supplied facts.</p><div class="panel" style="white-space:pre-wrap">'+esc(text||'')+'</div><div class="actions">'+close+'</div>');return;
      }
      if(cloudBtn.dataset.byoUse){
        const id=cloudBtn.dataset.byoUse;
        byo.status=await byoClient().setActive(id==='builtin'?null:id);
        render();toast('Using: '+activeAiLabel()+'.');return;
      }
      if(cloudBtn.dataset.byoTest){
        const id=cloudBtn.dataset.byoTest;
        toast('Testing your '+window.AjuaByoAi.PROVIDERS[id].label+' connection\u2026');
        await byoClient().testConnection(id);
        toast('Connection works: your '+window.AjuaByoAi.PROVIDERS[id].label+' replied.');return;
      }
      if(cloudBtn.dataset.byoRemove){
        const id=cloudBtn.dataset.byoRemove;
        if(!confirm('Remove your '+window.AjuaByoAi.PROVIDERS[id].label+' key from this device?'))return;
        byo.status=await byoClient().remove(id);
        byo.filter='available';byo.openPanel=null;
        render();toast('Key removed from this device. Using: '+activeAiLabel()+'.');return;
      }
      if(cloudBtn.dataset.askKeyword||cloudBtn.dataset.askLocation){
        await searchLiveJobs(cloudBtn.dataset.askKeyword||liveJobs.query,
          cloudBtn.dataset.askLocation||liveJobs.location,
          cloudBtn.dataset.askLocation?'place':liveJobs.locationMode);
        return;
      }
      if(cloudBtn.dataset.aiSummary){
        if(!liveJobs.items.length)throw new Error('Search live jobs first.');
        toast('Asking '+activeAiLabel()+' to summarize\u2026');
        const jobs=liveJobs.items.slice(0,30).map(j=>({title:j.title,company:j.company,location:j.location,type:j.type,source:j.source||''}));
        const text=await runAiText('results_summary',{jobs});
        modal('<h2>AI summary of results</h2><p>Using: '+esc(activeAiLabel())+'. Based only on the listings shown; always check the original listing.</p><div class="panel" style="white-space:pre-wrap">'+esc(text||'')+'</div><div class="actions">'+close+'</div>');return;
      }
      if(cloudBtn.dataset.explainLive){
        const j=liveJobs.items.find(x=>x.id===cloudBtn.dataset.explainLive)||cloudData.saved.find(x=>x.id===cloudBtn.dataset.explainLive);
        if(!j)throw new Error('Listing no longer loaded. Search again.');
        toast('Asking '+activeAiLabel()+' to explain this match\u2026');
        const text=await runAiText('match_explain',{
          profile:cloudWorkspace?cloudWorkspace.profile:state.profile,
          resumeText:selectedText(),
          job:{title:j.title,company:j.company,location:j.location,type:j.type,category:j.category,tags:j.tags||[],description:(j.searchText||j.description||'').slice(0,4000),source:j.source||''}});
        modal('<h2>Match explanation</h2><p><b>'+esc(j.title)+'</b> \u00b7 '+esc(j.company)+' \u00b7 '+esc(j.location)+'</p><p>Using: '+esc(activeAiLabel())+'. Based only on your supplied facts. Keyword overlap is not proof of qualification.</p><div class="panel" style="white-space:pre-wrap">'+esc(text||'')+'</div><div class="actions">'+close+'</div>');return;
      }
      if(cloudBtn.dataset.saveLive){
        const j=liveJobs.items.find(x=>x.id===cloudBtn.dataset.saveLive);if(!j)throw new Error('Listing no longer loaded. Search again.');
        if(cloudData.saved.some(x=>x.id===j.id)){await persistCloudSaved(cloudData.saved.filter(x=>x.id!==j.id));toast('Removed from saved jobs.');}
        else{await persistCloudSaved([{...j,savedAt:new Date().toISOString()},...cloudData.saved]);toast('Saved to your cloud workspace.');}
        render();return;
      }
      if(cloudBtn.dataset.removeSavedLive){
        await persistCloudSaved(cloudData.saved.filter(x=>x.id!==cloudBtn.dataset.removeSavedLive));
        render();toast('Removed from saved jobs.');return;
      }
      if(cloudBtn.dataset.trackLive||cloudBtn.dataset.trackSaved){
        const id=cloudBtn.dataset.trackLive||cloudBtn.dataset.trackSaved;
        const j=liveJobs.items.find(x=>x.id===id)||cloudData.saved.find(x=>x.id===id);
        if(!j)throw new Error('Listing no longer loaded. Search again.');
        cloudAppForm({id:'app-'+j.id,title:j.title,company:j.company,url:j.url,source:j.source||'',status:'Planned',date:new Date().toISOString().slice(0,10),notes:''});return;
      }
      if(cloudBtn.dataset.addCloudApp){cloudAppForm(null);return;}
      if(cloudBtn.dataset.editCloudApp){
        const a=cloudData.applications.find(x=>x.id===cloudBtn.dataset.editCloudApp);
        if(!a)throw new Error('Application not found.');cloudAppForm(a);return;
      }
      if(cloudBtn.dataset.deleteCloudApp){
        if(!confirm('Delete this tracked application from your cloud workspace?'))return;
        await persistCloudApplications(cloudData.applications.filter(x=>x.id!==cloudBtn.dataset.deleteCloudApp));
        render();toast('Application deleted.');return;
      }
      if(cloudBtn.dataset.exportCloud){
        const sync=cloudSync();
        const [ws,saved,apps,primary]=await Promise.all([
          client.getWorkspace(),sync.getSavedJobs(),sync.getApplications(),
          client.rpc('get_my_primary_resume').catch(()=>({reviewed_text:null,revision:ws.primary_resume_revision}))]);
        const doc=window.AjuaCloudSync.buildExport({
          accountEmail:cloudSession()?.user?.email||'',
          profile:ws.profile,profileRevision:ws.profile_revision,
          primaryReviewedText:primary.reviewed_text,
          primaryReviewedTextRevision:primary.revision,
          savedJobs:saved.items,applications:apps.items});
        download('ajua-careers-ai-export-'+new Date().toISOString().slice(0,10)+'.json',
          JSON.stringify(doc,null,2),'application/json;charset=utf-8');
        toast('Cloud data export downloaded.');return;
      }
      if(cloudBtn.dataset.syncPrimary){
        const primary=cvFiles.find(f=>f.id===cvPrimary);
        if(!primary||!primary.reviewedText)throw new Error('Choose a primary CV with reviewed text first.');
        const result=await client.savePrimaryResume(primary.reviewedText,cloudWorkspace?cloudWorkspace.primary_resume_revision:0);
        await loadCloudWorkspace();render();
        toast('Primary reviewed text synced. Revision '+result.revision+'. Quota '+result.quota_used_bytes+' / '+result.quota_limit_bytes+' bytes.');return;
      }
    }catch(err){toast(err.message||'Action failed.');}
    return;
  }
  const b=e.target.closest('button');if(!b||(b.type==='submit'&&b.form))return;const d=b.dataset;
  try{
    if(d.workspace){if(backupBusy)throw new Error('Wait until the local backup action finishes.');switchWorkspace(d.workspace);return;}
    if(d.demoAction){if(backupBusy)throw new Error('Wait until the backup action finishes.');await demoAction(d.demoAction,d.demoArg);return;}
    if(b.classList&&b.classList.contains('authbtn')&&!cloudSession()){location.href='auth.html';return;}
    if(d.page){if(d.page==='storage'&&page==='storage')await openStorage();else go(d.page);return;}
    if('close'in d){$('#modal').close();return;}
    if(b.id==='mobile'){$('#side').classList.toggle('open');return;}
    if(d.view){const j=all().find(x=>x.id===d.view);if(j)viewJob(j);return;}
    requireWork();
    if(d.save){mutate(n=>{n.saved=n.saved.includes(d.save)?n.saved.filter(x=>x!==d.save):[...n.saved,d.save];});render();}
    else if(d.hide){mutate(n=>{if(!n.hidden.includes(d.hide))n.hidden.push(d.hide);});endModal();}
    else if(b.id==='restore-hidden'){mutate(n=>n.hidden=[]);render();}
    else if(b.id==='addjob'||d.editJob)jobForm(d.editJob);
    else if(d.removeJob&&confirm('Remove this manual record? Tracked applications remain.')){mutate(n=>{n.jobs=n.jobs.filter(x=>x.id!==d.removeJob);n.saved=n.saved.filter(x=>x!==d.removeJob);});endModal();}
    else if(b.id==='addcompany'||d.editCompany)companyForm(d.editCompany);
    else if(d.removeCompany&&confirm('Remove this manual company record?')){mutate(n=>n.companies=n.companies.filter(x=>x.id!==d.removeCompany));render();}
    else if(b.id==='import-companies')modal('<h2>Import company CSV</h2><p>Paste '+(workspace==='cloud'?'':'fictional ')+'CSV data (name and location required). Records stay in this browser.</p><form id="csvform">'+area('csv','CSV text','name,location,industry,website,hrEmail,careerEmail,mainEmail,careersUrl,source\n',8)+'<div class="field"><label for="csvfile">Or select CSV file</label><input id="csvfile" type="file" accept=".csv,text/csv"></div><div class="actions">'+close+submit('Import locally')+'</div></form>');
    else if(b.id==='export-companies'){download('ajua-companies.csv',C.encodeCompanies(state.companies),'text/csv;charset=utf-8');toast('Companies CSV downloaded (contacts included).');}
    else if(d.track){
      const j=all().find(x=>x.id===d.track);if(!j)return;if(j.status==='Expired')throw new Error('Expired listing cannot be prepared.');
      if(state.prefs.mode==='search')throw new Error('Search-only mode does not prepare applications.');
      const existing=state.applications.find(a=>a.jobKey===C.canonicalJob(j)||a.id===j.id);
      if(existing){appForm(existing);return;}
      await prepareApplication(j);
    }else if(d.app)appForm(findApp(d.app));
    else if(d.rebuild)await rebuildPreview(d.rebuild,d.profileSkills==='yes');
    else if(d.approve||d.simulate||d.transition){
      if(d.transition&&['Approved','Simulated submitted'].includes(d.next))throw new Error('Use the review controls.');
      await decideApplication(d.approve||d.simulate||d.transition,d.approve?'Approved':d.simulate?'Simulated submitted':d.next);
    }else if(d.removeApp&&confirm('Remove this local application record?')){mutate(n=>n.applications=n.applications.filter(x=>x.id!==d.removeApp));render();}
    else if(d.agent)agentForm(d.agent);
    else if(d.agentTest){mutate(n=>{const a=n.agents.find(x=>x.name===d.agentTest);if(!a)throw new Error('Configure mock agent first.');a.tested=true;log(n,'Mock agent test passed');});render();toast('Mock response passed. No provider call.');}
    else if(d.agentRevoke){mutate(n=>{n.agents=n.agents.filter(x=>x.name!==d.agentRevoke);log(n,'Mock agent configuration removed');});render();}
    else if(d.backupMode){if(demoState().busy)throw new Error('Wait for the current operation to finish.');if(backupBusy)throw new Error('Backup already in progress.');backupForm(d.backupMode,d.backupKind);}
    else if(b.id==='vault-auto-select'){mutate(n=>n.selectedCv='');render();}
    else if(b.id==='vault-add'){
      const files=Array.from($('#vault-file').files),active=vault,owner=workspace;if(!files.length)throw new Error('Select files first.');b.disabled=true;let count=0,errors=[];
      for(const f of files){if(workspace!==owner)break;try{await active.add(f);count++;}catch(ex){errors.push(ex.message);}}
      if(workspace===owner){await loadVault();toast(count+' local file(s) added'+(errors.length?' · '+errors.join('; '):''));}
    }else if(d.vaultEdit){
      const owner=workspace,active=vault,snapshot=await active.inspect();
      if(workspace!==owner||active!==vault)return;
      const f=snapshot.files.find(x=>x.id===d.vaultEdit);
      if(!f)throw new Error('Original unavailable. Reopen the vault.');
      reviewStart={id:f.id,primary:snapshot.primary,reviewedText:f.reviewedText};
      modal('<h2>Review resume text</h2><p>'+esc(f.name)+'</p><p>Paste or extract text, then check it before saving. No cloud transfer.</p><form id="vault-textform"><input type="hidden" name="resumeId" value="'+esc(f.id)+'">'+ (f.type==='DOCX'?button('Extract DOCX text locally','data-extract="'+esc(f.id)+'"','secondary'):'<p>PDF extraction is not available in this build; paste text manually.</p>')+area('reviewedText','Reviewed resume text',f.reviewedText,8)+'<label class="checkrow"><input type="checkbox" name="primary" '+(reviewStart.primary===f.id?'checked':'')+'> Make this the only primary reviewed text</label><div class="actions">'+close+submit('Save reviewed text')+'</div></form>');
    }else if(d.extract){const owner=workspace,f=await vault.get(d.extract);if(!f)return;b.disabled=true;try{const t=await AjuaResumeReader.extract(f.blob);if(workspace===owner&&$('#f-reviewedText'))$('#f-reviewedText').value=t;toast('Extracted main document text; review before saving.');}finally{b.disabled=false;}}
    else if(d.vaultPrimary){
      const owner=workspace,active=vault;if(cvPrimary&&cvPrimary!==d.vaultPrimary&&!confirm('Replace the local primary? Previous original and reviewed text remain on this device. Backend text changes only by explicit sync.'))return;
      await active.choosePrimary(d.vaultPrimary,cvPrimary);if(workspace===owner){await loadVault();render();toast('Primary selected locally. Backend unchanged.');}
    }
    else if(d.vaultSelect){if(!cvFiles.some(f=>f.id===d.vaultSelect&&f.reviewedText))throw new Error('Review this resume before matching.');mutate(n=>n.selectedCv=d.vaultSelect);render();toast('Resume selected for local matching.');}
    else if(d.vaultDownload){const owner=workspace,f=await vault.get(d.vaultDownload);if(f&&workspace===owner)download(f.name,f.blob);}
    else if(d.vaultRemove&&confirm('Remove this browser original and reviewed text? Any explicitly synced backend primary remains until replaced; no backend deletion is performed.')){const owner=workspace;await vault.remove(d.vaultRemove);if(workspace===owner){mutate(n=>{if(n.selectedCv===d.vaultRemove)n.selectedCv='';
        n.applications=n.applications.map(a=>a.cvId===d.vaultRemove&&['Draft','Approved'].includes(a.status)?resetApproval(a):a);});await loadVault();}}
  }catch(err){toast(err.message||'Action failed.');}
}
async function handleSubmit(e){
  e.preventDefault();const f=e.target,id=f.getAttribute('id'),v=Object.fromEntries(new FormData(f));
  const owner=workspace;
  try{
    if(f.classList&&f.classList.contains('byo-form')){
      const provider=f.dataset.provider;
      const apiKey=v.apiKey||'',model=v.model||'';
      // Clear the key from the form immediately; it is never persisted
      // anywhere except encrypted on this device.
      if(f.elements&&f.elements.apiKey)f.elements.apiKey.value='';
      delete v.apiKey;
      const connected=byo.status&&byo.status.providers[provider]&&byo.status.providers[provider].connected;
      byo.status=apiKey.trim()
        ?await byoClient().connect(provider,apiKey,model)
        :connected?await byoClient().updateModel(provider,model)
        :await byoClient().connect(provider,apiKey,model);
      byo.filter='connected';byo.openPanel=provider;
      render();
      toast('Your '+window.AjuaByoAi.PROVIDERS[provider].label+' key is saved encrypted on this device only. Using: '+activeAiLabel()+'.');
      return;
    }
    if(id==='askaiform'){
      askAi.text=v.askText||'';
      if(!askAi.text.trim())throw new Error('Describe the job you are looking for first.');
      askAi.status='loading';askAi.error='';askAi.suggestions=null;render();
      try{
        const text=await runAiText('search_suggest',{request:askAi.text,
          profile:cloudWorkspace?cloudWorkspace.profile:state.profile,resumeText:selectedText()});
        askAi.suggestions=window.AjuaByoAi.parseSuggestions(text);
        askAi.status='done';
      }catch(err){
        askAi.status='error';
        askAi.error=(err.message||'AI search help failed.')
          +(activeAiId()?'':' If this keeps failing, connect your own AI on the AI agents page.');
      }
      if(page==='jobs')render();
      return;
    }
    if(id==='interviewform'){
      interviewUI.trade=v.interviewTrade||'mep';interviewUI.level=v.interviewLevel||'fresher';
      interviewUI.index=0;interviewUI.answer='';interviewUI.feedback='';interviewUI.status='idle';render();return;
    }
    if(id==='interviewpracticeform'){
      interviewUI.answer=v.interviewAnswer||'';
      if(!interviewUI.answer.trim())throw new Error(t('Write your answer first.'));
      const I=window.AjuaInterview;
      const questions=I?I.questionsFor(interviewUI.trade,interviewUI.level):[];
      const q=questions[Math.min(interviewUI.index,questions.length-1)];
      const locale=globalThis.AjuaI18n?globalThis.AjuaI18n.getLocale():'en';
      interviewUI.status='loading';interviewUI.error='';render();
      try{
        interviewUI.feedback=await runAiText('interview_feedback',{
          trade:interviewUI.trade,level:interviewUI.level,
          question:q?(q.q[locale==='ta'?'ta':'en']||q.q.en):'',
          answer:interviewUI.answer,language:locale,
          profile:cloudWorkspace?cloudWorkspace.profile:state.profile,
          resumeText:selectedText()});
        interviewUI.status='done';
      }catch(err){
        interviewUI.status='error';
        interviewUI.error=t('AI feedback is not available right now. Use the self-check checklist below.')
          +' ('+(err.message||'')+')';
      }
      if(page==='interview')render();
      return;
    }
    if(id==='livejobsform'){await searchLiveJobs(v.liveQuery||'',v.liveLocation||'',v.liveLocationMode||'worldwide');return;}
    if(id==='guidedcompanysearch'){
      dirSearch.category=v.dirCategory||'mep';
      dirSearch.keyword=(v.dirKeyword||'').trim();
      dirSearch.worldwide=v.dirWorldwide==='on';
      dirSearch.country=(v.dirCountry||'').trim()||'United Arab Emirates';
      await searchDirectoryCompanies();return;
    }
    if(id==='livecompanysearch'){await searchLiveCompanies(v.liveCompanyQuery||'');return;}
    if(id==='cloudappform'){
      const item={id:v.recordId||('app-'+uid()),title:v.title,company:v.company,url:v.url,status:v.status,date:v.date,notes:v.notes,source:v.source||'',updatedAt:new Date().toISOString()};
      const rest=cloudData.applications.filter(x=>x.id!==item.id);
      await persistCloudApplications([item,...rest]);
      endModal();toast('Application saved to cloud.');return;
    }
    if(id==='filterform'){
      Object.assign(filters,{query:v.query,region:v.region,category:v.category,type:v.type,workMode:v.workMode,sort:v.sort,activeOnly:v.activeOnly==='on'});
      if(canWork())mutate(n=>{if(v.cv&&!cvFiles.some(f=>f.id===v.cv&&f.reviewedText))throw new Error('Selected reviewed resume unavailable.');n.selectedCv=v.cv||'';});render();return;
    }
    requireWork();
    if(id==='profileform'){
      if(workspace==='cloud'){
        const client=window.AjuaSupabaseAuth.createClient();
        const result=await client.saveProfile({fullName:v.name,jobTitle:v.title,location:v.location,skills:v.skills},cloudWorkspace?cloudWorkspace.profile_revision:0);
        mutate(n=>{n.profile={...n.profile,...v};log(n,'Profile synced to cloud');});
        await loadCloudWorkspace();render();
        toast('Profile saved to cloud. Revision '+result.revision+'. Quota '+result.quota_used_bytes+' / '+result.quota_limit_bytes+' bytes.');return;
      }
      if(v.email&&!v.email.toLowerCase().endsWith('.invalid'))throw new Error('Use a fictional .invalid email only.');mutate(n=>{n.profile={...n.profile,...v};log(n,'Profile changed locally');});render();toast('Profile saved locally.');return;}
    if(id==='companysearch'){companyQuery=v.companyQuery;render();return;}
    if(id==='jobform'){
      if(v.url&&!C.httpUrl(v.url)||v.source&&!C.httpUrl(v.source))throw new Error('Use valid HTTP(S) links.');
      const j={...v,id:v.recordId||uid(),skills:v.skills.split(',').map(x=>x.trim()).filter(Boolean),sample:false};delete j.recordId;
      if(C.jobDuplicate(j,state.jobs))throw new Error('Duplicate job record.');
      mutate(n=>{n.jobs=n.jobs.filter(x=>x.id!==j.id).concat(j);log(n,'Manual job saved');});endModal();toast('Manual job saved.');
    }else if(id==='companyform'){
      const c=C.verifyCompany({...v,id:v.recordId||uid(),sample:false});delete c.recordId;
      if(state.companies.some(x=>x.id!==c.id&&C.companyKey(c)===C.companyKey(x)))throw new Error('Duplicate company record.');
      mutate(n=>{n.companies=n.companies.filter(x=>x.id!==c.id).concat(c);log(n,'Manual company saved');});endModal();
    }else if(id==='csvform'){
      const file=$('#csvfile').files[0];if(file&&file.size>2000000)throw new Error('CSV test limit is 2 MB.');
      const text=file?await file.text():v.csv;if(owner!==workspace)return;
      const {valid,errors}=C.decodeCompanies(text);let added=0,duplicates=0;
      mutate(n=>{for(const c of valid){if(n.companies.some(x=>C.companyKey(c)===C.companyKey(x))){duplicates++;continue;}n.companies.push({...c,id:uid(),sample:false});added++;}log(n,'CSV imported locally');});endModal();toast(added+' added · '+duplicates+' duplicates · '+errors.length+' invalid'+(errors.length?' · '+errors.slice(0,3).join('; '):''));
    }else if(id==='appform'){
      await saveApplication(v);
    }else if(id==='agentform'){
      if(!providers.some(x=>x[0]===v.provider))throw new Error('Unknown mock provider.');
      mutate(n=>{n.agents=n.agents.filter(x=>x.name!==v.provider).concat({name:v.provider,model:v.model,purpose:v.purpose,tested:false});log(n,'Mock agent configuration saved');});endModal();
    }else if(id==='prefs'){
      mutate(n=>n.prefs={...n.prefs,mode:v.mode,location:v.location,salary:v.salary,language:v.language,daily:v.daily==='on'});if(globalThis.AjuaI18n&&v.language)globalThis.AjuaI18n.setLocale(v.language);render();toast(t('Preferences saved; no automation activated.'));
    }else if(id==='backupform'){
      if(backupBusy)throw new Error('Backup already in progress.');
      if(!['export','import'].includes(v.mode)||!['resumes','archive'].includes(v.kind))throw new Error('Unknown backup action.');
      const active=vault,client=demoState(owner).client,kind=v.kind,pass=v.passphrase;
      if(v.mode==='export'&&pass!==v.repeat)throw new Error('Passphrases do not match.');
      const file=$('#backup-file')?.files[0];
      if(v.mode==='import'&&(!file||file.size>AjuaBackup.MAX_ENVELOPE))throw new Error('Select a valid bounded .ajuabackup file.');
      // Remove passphrase from the form immediately. It is never persisted.
      for(const k of ['passphrase','repeat']){if(f.elements?.[k])f.elements[k].value='';delete v[k];}
      backupBusy=true;const submitButton=f.querySelector?.('button[type=submit]');if(submitButton)submitButton.disabled=true;
      try{
        if(v.mode==='export'){
          const data=kind==='resumes'?await AjuaBackup.packResumes(await active.inspect()):await client.exportCopies();
          const sealed=await AjuaBackup.seal(owner,kind,data,pass);
          if(workspace!==owner)return;
          download('AJUA-V061-'+owner+'-'+kind+'-'+Date.now()+'.ajuabackup',sealed,'application/octet-stream');
          endModal();toast('Encrypted backup download prepared. Verify and keep the file.');
        }else{
          const data=await AjuaBackup.open(owner,kind,await file.text(),pass);
          let result;
          if(kind==='resumes'){
            const snapshot=await AjuaBackup.unpackResumes(data,AjuaVault.validateFile,AjuaVault.validateText);
            if(workspace!==owner)return;
            if(!confirm('Import '+snapshot.files.length+' verified resume file(s) into '+workspaceLabel()+'? Existing originals will not be overwritten.'))return;
            result=await active.importResumes(snapshot);
          }else{
            if(workspace!==owner)return;
            if(!confirm('Import verified archive copies locally? No server write or plan replay will occur.'))return;
            result=await client.importCopies(data);
          }
          if(workspace!==owner)return;
          const summary='Imported '+result.added+' record(s)'+(result.skipped?' · '+result.skipped+' already present':'')+'.';
          if(kind==='archive'){
            // Import has committed locally. A failed GET must not be reported as a failed import.
            const d=demoState(owner);
            d.refreshToken=null;d.snapshot=null;d.device=null;d.preview=null;d.message='Reading the latest backend index…';
            endModal();
            const fresh=await demoRefresh(owner);
            if(workspace===owner)toast(summary+(fresh?' Backend index refreshed.':' Copies retained. Refresh backend & journal to reconnect.'));
          }else{
            endModal();await loadVault();
            if(workspace===owner)toast(summary+' Backend unchanged.');
          }
        }
      }finally{backupBusy=false;if(submitButton)submitButton.disabled=false;}
    }else if(id==='vault-textform'){
      const active=vault,text=AjuaVault.validateText(v.reviewedText),expected=reviewStart;
      if(!expected||expected.id!==v.resumeId)throw new Error('Reopen this review first.');
      if(v.primary==='on'&&expected.primary&&expected.primary!==v.resumeId&&!confirm('Replace the local primary? Previous reviewed text is retained. Backend remains unchanged until explicit sync.'))return;
      await active.updateText(v.resumeId,text,v.primary==='on',expected);
      if(owner!==workspace||vault!==active||reviewStart!==expected)return;
      reviewStart=null;
      endModal();toast('Reviewed text saved locally.');await loadVault();
    }
  }catch(err){toast(err.message||'Unable to save.');}
}
// V0.5: explicit synthetic sync, no automatic upload/import or external service.
const demoStates=new Map();
const demoLocalKey=id=>'ajua-careers-v061-ui-'+id;
function demoState(owner=workspace){
  if(!demoStates.has(owner))demoStates.set(owner,{client:AjuaDemo.createClient({workspace:owner}),snapshot:null,local:null,device:null,busy:false,message:'Refresh the local backend before writing.',error:false,preview:null});
  return demoStates.get(owner);
}
const demoBtn=(label,action,arg='',disabled=false)=>button(label,'data-demo-action="'+esc(action)+'" data-demo-arg="'+esc(arg)+'" '+(disabled?'disabled':''),'secondary');
function demoUsage(d){
  const u=d.snapshot?.usage;
  return u?'<div class="demo-grid"><div><strong>'+u.usedBytes.toLocaleString()+' / 1,000,000 B</strong><p>Local SQLite logical quota · '+u.warning+'% warning level · epoch '+u.epoch+'</p></div><div>'+Object.entries(u.byPriority).map(([p,n])=>'<div>'+p+' — '+n.toLocaleString()+' B</div>').join('')+'</div></div><div class="quota-track"><span style="width:'+Math.min(100,u.usedBytes/10000)+'%"></span></div>':'<p>No backend snapshot loaded. Refresh to connect to loopback.</p>';
}
function demoControls(d){
  const b=d.busy;
  if(page==='profile')return '<h3>Sync reviewed synthetic fields</h3><p>Backend revisions: profile '+(d.snapshot?.records.find(r=>r.kind==='profile')?.revision||0)+' · primary '+(d.snapshot?.records.find(r=>r.kind==='primary_resume')?.revision||0)+'.</p><p>First save the profile or review a local resume. Sync sends only allowlisted profile fields or the single selected primary reviewed text to this machine\'s SQLite demo. Contact email, original file, alternate CV and filenames remain browser-only. Removing a local original does not delete previously synced backend text.</p><div class="actions">'+demoBtn('Sync saved profile','profile','',b||!d.snapshot)+demoBtn('Load backend profile into editor','load-profile','',b||!d.snapshot)+demoBtn('Sync primary reviewed text','primary','',b||!d.snapshot||!cvPrimary)+demoBtn('View synced primary text','view-primary','',b||!d.snapshot?.records.some(r=>r.kind==='primary_resume'))+'</div>';
  if(page==='saved')return '<h3>Sync saved job references</h3><p>Sync is explicit. Removing a browser shortlist item does not delete its backend record.</p>'+all().filter(j=>state.saved.includes(j.id)).map(j=>'<div class="demo-row">'+esc(j.title)+' '+demoBtn('Sync reference','job',j.id,b||!d.snapshot)+'</div>').join('');
  if(page==='companies')return '<h3>Sync fictional company contacts</h3><p>Only fictional .invalid links/emails accepted for sync; the preferred contact is stored, not opened.</p>'+allCompanies().map(c=>'<div class="demo-row">'+esc(c.name)+' '+demoBtn('Sync company','company',c.id,b||!d.snapshot)+'</div>').join('');
  if(page==='applications')return '<h3>Sync simulated application reference</h3><p>Real sending status is never synced. A simulated submission is stored as Approved; no message, attachment or destination is transmitted.</p>'+state.applications.map(a=>'<div class="demo-row">'+esc(a.title)+' '+demoBtn('Sync reference','application',a.id,b||!d.snapshot)+'</div>').join('');
  if(page==='agents')return '<h3>Sync disconnected agent metadata</h3>'+state.agents.map(a=>'<div class="demo-row">'+esc(a.name)+' '+demoBtn('Sync metadata','agent',a.name,b||!d.snapshot)+'</div>').join('');
  if(page==='settings')return '<p>Supported job-location preference is synced with the profile. Other preferences remain browser-local.</p>'+demoBtn('Sync saved profile & preferences','profile','',b||!d.snapshot);
  return '';
}
function restoreControl(record,local,busy){
  const exact=local.copies.some(c=>c.id===AjuaDemo.copyId(record)&&c.bytes===record.bytes&&c.deviceId===record.deviceId);
  return exact?demoBtn('Restore exact device copy','restore',record.kind+'/'+record.key,busy):
    '<small>Matching copy unavailable here. Import the matching archive and refresh the index.</small>';
}
function demoPanel(full=false){
  const d=demoState(),b=d.busy,l=d.local||{operations:[],copies:[]};
  const snapshot=d.snapshot;
  let h='<section class="demo-panel" id="demo-panel"><div class="section-head"><div><span class="demo-pill">SYNTHETIC LOCAL DEMO · NOT AUTHENTICATION</span><h2>Local backend & device sync</h2></div>'+demoBtn('Refresh backend & journal','refresh','',b)+'</div>'+
   '<p class="muted">No external services. Explicit local writes only. Browser records and backend records are separate; review existing revision before replacing. Use fictional data only.</p>'+
   '<div id="demo-status" role="status" class="demo-status '+(d.error?'demo-error':'')+'">'+esc(d.busy?'Working… '+d.message:d.message)+'</div>'+demoUsage(d)+demoControls(d);
  if(full){
    const dev=d.device;
    h+='<section class="panel compact-panel"><h3>Transactional migration lab</h3><p>Seed only a nearly empty workspace with fixed fictional P2/P3 records. Stage a 200 KB synthetic P2 record, then save/read back/verify each copy in IndexedDB before acknowledgement and commit. The server holds cloud-simulated data until commit.</p>'+
      '<div class="formgrid">'+select('demo-online','Simulated device availability',[['yes','Online'],['no','Offline']],dev?.online?'yes':'no')+
      field('demo-capacity','Advertised free capacity (bytes)',dev?.capacity??0,'number','min="0" max="4000000" step="1"')+'</div>'+
      '<p>Current advertised capacity: '+(dev?dev.capacity.toLocaleString()+' B':'Unknown')+'. This is a synthetic limit, not actual browser quota.</p>'+
      '<div class="actions">'+demoBtn('Save simulated device state','device','',b||!dev)+demoBtn('Seed synthetic quota lab','seed','',b||!snapshot)+demoBtn('Stage 200 KB write','stage','',b||!snapshot)+'</div></section>';
  }
  h+='<h3>Durable operation journal</h3><p class="muted">Prepared data survives reload; failed writes retain the same request ID. Pending copy does not release backend data. Abort preserves all copies and incoming data.</p><div class="demo-list">'+
  (l.operations.length?l.operations.map(o=>'<div class="demo-row"><strong>'+esc(o.action+' · '+o.kind+'/'+o.key)+'</strong><small>'+esc(o.phase+(o.error?' · '+o.error+' — '+o.message:''))+'</small><div class="actions">'+
    (!['done','aborted'].includes(o.phase)?demoBtn(o.planId?'Copy / verify / commit or retry':'Retry same request','retry',o.id,b):'')+
    (o.planId&&['pending','commit-ready'].includes(o.phase)?demoBtn('Abort plan','abort',o.id,b):'')+'</div></div>').join(''):'<p>No staged operations in this browser.</p>')+'</div>';
  if(full){
    h+='<h3>Backend record index</h3><p class="muted">Locations reflect the persisted SQLite record index. Device-only payloads are not in backend rows.</p><div class="demo-list">'+
    (snapshot?.records.length?snapshot.records.map(r=>'<div class="demo-row"><strong>'+esc(r.kind+'/'+r.key)+'</strong><small>'+esc(r.priority+' · revision '+r.revision+' · '+r.bytes+' B · '+(r.location==='cloud'?'Local SQLite':'Device-only'))+'</small>'+
      (r.location==='cloud'?demoBtn('Read backend record','read',r.kind+'/'+r.key,b):restoreControl(r,l,b))+'</div>').join(''):'<p>No records in the loaded snapshot.</p>')+'</div>';
    h+='<h3>Device archive</h3><p>'+l.copies.length+' copy/copies stored by this browser. Copies are retained after restore or abort. Browser eviction remains possible. Export verified copies separately; the journal and backend are not backed up by this action.</p>'+backupActions('archive');
    if(snapshot?.plans.length)h+='<h3>Pending backend plans</h3>'+snapshot.plans.map(p=>'<div class="demo-row">'+esc(p.id)+(l.operations.some(o=>o.planId===p.id)?' · journal linked':demoBtn('Abort orphan plan','orphan',p.id,b))+'</div>').join('');
    if(d.preview)h+='<h3>Backend read-back</h3><pre>'+esc(d.preview)+'</pre>';
  }
  return h+'</section>';
}
async function demoRefresh(owner,keepMessage=false){
  const d=demoState(owner),token=Symbol('refresh');
  d.refreshToken=token;
  let local=null;
  try{
    local=await d.client.local();
    if(token!==d.refreshToken)return false;
    const [snapshot,device]=await Promise.all([d.client.sync(),d.client.device()]);
    if(token!==d.refreshToken)return false;
    d.local=local;d.snapshot=snapshot;d.device=device;
    if(!keepMessage){d.message='Connected to synthetic local SQLite. Revision snapshot refreshed.';d.error=false;}
  }catch(e){
    if(token!==d.refreshToken)return false;
    d.local=local;d.snapshot=null;d.device=null;d.preview=null;d.error=true;
    d.message=(local?(e.code||'BACKEND_UNAVAILABLE')+' — ':'Device journal unavailable — no transfer: ')+e.message;
  }
  if(workspace===owner)render();
  return Boolean(d.snapshot);
}
function demoExpected(d,kind,key){
  if(!d.snapshot)throw new Error('Refresh backend first.');
  const r=d.snapshot.records.find(r=>r.kind===kind&&r.key===key);
  if(r?.location==='device')throw new Error('Restore the device-only record before replacing it.');
  return r?.revision||0;
}
async function demoQueue(d,kind,key,data){
  const revision=demoExpected(d,kind,key);
  if(revision>0&&!confirm('Replace the synthetic backend record at displayed revision '+revision+'? A concurrent change will be rejected.'))return null;
  return d.client.queue(kind,key,data,revision);
}
function demoOnlyReference(value){
  if(!value)return '';
  if(C.validEmail(value)&&value.toLowerCase().endsWith('.invalid'))return value;
  const url=C.httpUrl(value);if(url&&new URL(url).hostname.endsWith('.invalid'))return url;
  throw new Error('Sync only fictional .invalid contact/address references.');
}
async function demoAction(action,arg){
  const owner=workspace;if(!['demo-a','demo-b'].includes(owner))return;
  const d=demoState(owner);if(d.busy)return;d.busy=true;d.refreshToken=null;d.error=false;d.message='Performing '+action+'…';
  const ui=structuredClone(state),primary=cvFiles.find(f=>f.id===cvPrimary);
  // Capture form values before render, which replaces the form controls.
  const deviceOnline=$('#f-demo-online')?.value==='yes',deviceCapacity=Number($('#f-demo-capacity')?.value);
  render();
  try{
    let done;
    if(action==='refresh'){await demoRefresh(owner);return;}
    if(['profile','load-profile','job','company','agent','application'].includes(action))checkWorkspaceCopy();
    if(!d.snapshot&&!['retry','abort'].includes(action))throw new Error('Refresh backend first.');
    if(action==='profile'){const p=ui.profile;done=await demoQueue(d,'profile','primary',{name:p.name||'',title:p.title||'',location:p.location||'',skills:p.skills||'',preferences:{roles:p.title?[p.title]:[],locations:[...new Set([p.target,ui.prefs.location].filter(Boolean))],remote:false}});}
    else if(action==='load-profile'){
      const r=await d.client.getRecord('profile','primary');
      if(workspace!==owner)return;
      if(!confirm('Load backend profile fields into the browser editor? Browser-only fields remain.'))return;
      mutate(n=>{n.profile={...n.profile,name:r.data.name,title:r.data.title,location:r.data.location,skills:r.data.skills,target:r.data.preferences.locations[0]||''};});
      d.message='Backend profile loaded; browser-only fields preserved.';
    }
    else if(action==='view-primary'){
      const r=await d.client.getRecord('primary_resume','primary');
      if(workspace!==owner)return;
      modal('<h2>Synced primary reviewed text</h2>'+notice('Read-only backend text. No original attachment is available from SQLite. Reselect the original locally to attach it.')+
        '<p>Revision '+esc(r.revision)+'</p><textarea aria-label="Synced primary reviewed text" rows="12" readonly>'+esc(r.data.reviewedText)+'</textarea><div class="actions">'+close+'</div>');
      d.message='Read-only primary text loaded; local vault unchanged.';
    }
    else if(action==='primary'){
      if(!primary?.reviewedText)throw new Error('Select a reviewed primary text first.');
      const active=vault,fresh=await active.inspect();
      if(active!==vault||workspace!==owner)return;
      const file=fresh.files.find(x=>x.id===fresh.primary);
      if(!file||file.id!==primary.id||file.reviewedText!==primary.reviewedText)
        throw new Error('Primary changed in another tab. Review the current selection before syncing.');
      done=await demoQueue(d,'primary_resume','primary',{reviewedText:file.reviewedText,facts:{}});
    }
    else if(action==='job'){
      const j=[...ui.jobs,...samples].find(x=>x.id===arg&&ui.saved.includes(x.id));if(!j)throw new Error('Saved job not found.');
      done=await demoQueue(d,'saved_job',j.id,{title:j.title,companyId:'co-'+await AjuaDemo.sha256(C.normalize(j.company)),location:j.location,reference:demoOnlyReference(j.url||''),favorite:true});
    }
    else if(action==='company'){
      const c=[...ui.companies,...sampleCompanies].find(x=>x.id===arg);if(!c)throw new Error('Company not found.');
      const contact=C.selectContact(c),map={'HR / recruitment':'hr','Careers email':'careers-email','Careers website':'careers-url','General corporate':'general'};
      done=await demoQueue(d,'company',c.id,{name:c.name,channel:map[contact?.kind]||'general',contact:demoOnlyReference(contact?.value||''),evidence:'Fictional local demo',favorite:false});
    }
    else if(action==='application'){
      const a=ui.applications.find(x=>x.id===arg);if(!a)throw new Error('Application reference not found.');
      if(a.status==='Approved'){
        const active=vault;
        let issue;
        try{
          if(!a.reviewed||!a.approvalDigest||a.approvalDigest!==await reviewDigest(a,active))
            issue='The approved draft changed. Review again before syncing.';
        }catch(e){issue=e.message;}
        if(workspace!==owner||active!==vault)return;
        checkWorkspaceCopy();
        if(!state.applications.some(x=>x.id===a.id&&x.approvalDigest===a.approvalDigest&&x.status===a.status))
          throw new Error('Draft changed. Review it before syncing.');
        if(issue){
          mutate(n=>{n.applications=n.applications.map(x=>x.id===a.id?resetApproval(x):x);});
          throw new Error(issue);
        }
      }
      const statuses=['Planned','Draft','Approved','Interview','Offer','Rejected','Withdrawn','Closed'];
      const status=a.status==='Simulated submitted'?'Approved':statuses.includes(a.status)?a.status:'Draft';
      done=await demoQueue(d,'application_core',a.id,{jobId:a.id,dedupeKey:'job-'+await AjuaDemo.sha256(a.jobKey),status,companyId:'co-'+await AjuaDemo.sha256(C.normalize(a.company))});
    }
    else if(action==='agent'){
      const a=ui.agents.find(x=>x.name===arg);if(!a)throw new Error('Agent metadata not found.');
      done=await demoQueue(d,'agent_metadata','agent-'+await AjuaDemo.sha256(a.name),{provider:a.name,purpose:a.purpose,model:a.model,connected:false,scopes:[]});
    }
    else if(action==='device'){await d.client.setDevice(deviceOnline,deviceCapacity);d.message='Synthetic device state saved.';}
    else if(action==='seed'){await d.client.seed();d.message='Six fixed synthetic quota records committed atomically.';}
    else if(action==='stage'){if(d.snapshot.records.some(r=>r.key==='lab-incoming'))throw new Error('Lab incoming already exists; no overwrite performed.');done=await demoQueue(d,'application_detail','lab-incoming',{applicationId:'fictional-lab',notes:'x'.repeat(200000),draft:''});}
    else if(action==='retry'){done=await d.client.retry(arg);}
    else if(action==='abort'){done=await d.client.abort(arg);}
    else if(action==='orphan'){if(!confirm('Abort orphan plan? Cloud records will stay intact.'))return;await d.client.abortOrphan(arg);d.message='Orphan plan aborted; cloud-simulated data retained.';}
    else if(action==='read'){const [k,key]=arg.split('/');const v=await d.client.getRecord(k,key);d.preview=JSON.stringify(v,null,2).slice(0,2500);d.message='Read-back successful (preview limited to 2500 characters).';}
    else if(action==='restore'){
      const [k,key]=arg.split('/'),r=d.snapshot.records.find(x=>x.kind===k&&x.key===key&&x.location==='device');
      if(!r)throw new Error('Refresh to find the device record.');done=await d.client.restore({kind:r.kind,key:r.key,revision:r.revision,bytes:r.bytes,sha256:r.sha256});
    }
    if(done)d.message=done.phase==='pending'?'Pending plan: cloud-simulated records retained. Use Copy / verify / commit in journal.':done.phase==='aborted'?'Plan aborted; incoming and copies retained.':'Local backend committed. Journal and copies retained.';
    await demoRefresh(owner,true);
  }catch(e){d.error=true;d.message=(e.code?e.code+' — ':'')+e.message;try{d.local=await d.client.local();}catch{}}
  finally{d.busy=false;if(workspace===owner)render();}
}

document.addEventListener('click',handleClick);
document.addEventListener('ajua-language-change',()=>{render();});
document.addEventListener('submit',handleSubmit);
async function openStorage(){
  if(!canWork()||page!=='storage'||backupBusy||demoState().busy)return;
  await demoAction('refresh');
}
window.addEventListener('hashchange',()=>{route();return openStorage();});
{const client=window.AjuaSupabaseAuth?window.AjuaSupabaseAuth.createClient():null;
  if(client&&client.currentSession()){switchWorkspace('cloud');client.refreshSession();}
  route();loadCloudWorkspace();if(workspace==='cloud')startJobAlerts();
  if(typeof navigator!=='undefined'&&'serviceWorker' in navigator&&String(location.protocol||'').startsWith('http')){
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }}
