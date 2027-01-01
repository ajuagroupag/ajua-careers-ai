/* AJUA V0.3 deterministic local-only domain engine. No network, credentials or live services. */
(function(root){
'use strict';
const LIMIT=1000000;
const str=x=>String(x??'').trim();
const normalize=x=>str(x).normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
const utf8=x=>new TextEncoder().encode(String(x)).length;
const clone=x=>structuredClone(x);
const unique=xs=>[...new Set(xs)];
function httpUrl(value){
  if(!str(value))return '';
  try{const u=new URL(str(value));if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return '';return u.href;}catch{return '';}
}
function canonicalJob(j){
  const url=httpUrl(j.url);
  if(url){const u=new URL(url);u.hash='';for(const k of [...u.searchParams.keys()])if(/^utm_|^(ref|source|tracking)$/i.test(k))u.searchParams.delete(k);u.searchParams.sort();return u.href.replace(/\/$/,'');}
  return [j.company,j.title,j.location].map(normalize).join('|');
}
function jobDuplicate(j,others){return others.some(x=>x.id!==j.id&&canonicalJob(x)===canonicalJob(j));}
function companyKey(c){return normalize(c.name)+'|'+normalize(c.location);}
function validEmail(x){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str(x));}
function selectContact(c){for(const [key,label] of [['hrEmail','HR / recruitment'],['careerEmail','Careers email']])if(validEmail(c[key]))return {kind:label,value:str(c[key])};if(httpUrl(c.careersUrl))return {kind:'Careers website',value:httpUrl(c.careersUrl)};return validEmail(c.mainEmail)?{kind:'General corporate',value:str(c.mainEmail)}:null;}
function verifyCompany(c){
  const emailKeys=['hrEmail','careerEmail','mainEmail'];
  if(!str(c.name)||!str(c.location))throw new Error('Company and location are required.');
  for(const k of emailKeys)if(str(c[k])&&!validEmail(c[k]))throw new Error('Invalid contact email in '+k+'.');
  for(const k of ['website','careersUrl','source'])if(str(c[k])&&!httpUrl(c[k]))throw new Error('Invalid HTTP(S) URL in '+k+'.');
  return {...c,name:str(c.name),location:str(c.location),phone:str(c.phone).replace(/^'/,''),evidence:'Manual / unverified'};
}
function filterJobs(jobs,f={}){
  const words=normalize(f.query).split(' ').filter(Boolean);
  const list=jobs.filter(j=>{
    const text=normalize([j.title,j.company,j.location,j.category,j.desc,(j.skills||[]).join(' ')].join(' '));
    return words.every(w=>text.includes(w))&&(!f.region||normalize(j.location).includes(normalize(f.region)))&&(!f.category||j.category===f.category)&&(!f.type||j.type===f.type)&&(!f.workMode||j.workMode===f.workMode)&&(!f.activeOnly||j.status!=='Expired');
  });
  if(f.sort==='title')list.sort((a,b)=>a.title.localeCompare(b.title));
  if(f.sort==='newest')list.sort((a,b)=>String(b.posted||'').localeCompare(String(a.posted||'')));
  return list;
}
function skillMatch(job,text){
  const resume=normalize(text), skills=unique((job.skills||[]).map(normalize).filter(Boolean));
  const contains=s=>{const escaped=s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');return new RegExp('(^|[^\\p{L}\\p{N}])'+escaped+'($|[^\\p{L}\\p{N}])','u').test(resume);};
  const matched=skills.filter(contains);
  return {matched,missing:skills.filter(x=>!matched.includes(x)),score:skills.length?Math.round(matched.length*100/skills.length):null,method:'Keyword overlap; not AI or hiring probability'};
}
function makeDraft(job,profile={},resumeText='',{includeProfile=false}={}){
  const useCV=Boolean(str(resumeText));
  const evidence=skillMatch(job,useCV?resumeText:profile.skills);
  // Match each source separately so that no multi-word skill can span sources.
  if(useCV&&includeProfile===true){
    const combined=new Set([...evidence.matched,...skillMatch(job,profile.skills).matched]);
    const skills=unique((job.skills||[]).map(normalize).filter(Boolean));
    evidence.matched=skills.filter(k=>combined.has(k));
    evidence.missing=skills.filter(k=>!combined.has(k));
    evidence.score=skills.length?Math.round(evidence.matched.length*100/skills.length):null;
  }
  const name=str(profile.name)||'[Your name]';
  const lines=['Dear Hiring Team,','', 'I would like to express my interest in the '+str(job.title)+' position at '+str(job.company)+'.'];
  const source=useCV?(includeProfile===true?'My reviewed CV and profile include':'My reviewed CV includes'):'My reviewed profile includes';
  if(evidence.matched.length)lines.push(source+' the following relevant skills: '+evidence.matched.join(', ')+'.');
  lines.push('Please review my application and let me know if further information is required.','','Kind regards,',name);
  return {subject:'Application for '+str(job.title),body:lines.join('\n'),match:evidence};
}
const transitions={Planned:['Draft','Applied','Withdrawn'],Draft:['Approved','Applied','Withdrawn'],Approved:['Draft','Simulated submitted','Withdrawn'],'Simulated submitted':['Interview','Offer','Rejected','Withdrawn','Closed'],Applied:['Interview','Offer','Rejected','Withdrawn','Closed'],Interview:['Offer','Rejected','Withdrawn','Closed'],Offer:['Closed','Withdrawn'],Rejected:['Closed'],Withdrawn:['Closed'],Closed:[]};
function transition(app,next){
  if(!transitions[app.status]?.includes(next))throw new Error('Invalid application transition.');
  if(next==='Approved'&&(!str(app.subject)||!str(app.body)||!str(app.destination)||!app.reviewed))throw new Error('Review the exact destination, subject, message and resume selection first.');
  if(next==='Simulated submitted'&&(app.status!=='Approved'||!app.reviewed||!validEmail(app.destination)||!app.destination.endsWith('.invalid')))throw new Error('Approved reviewed draft and fictional destination required.');
  return {...app,status:next,updated:new Date().toISOString(),simulation:next==='Simulated submitted'||Boolean(app.simulation)};
}
function csvRows(text){
  const rows=[];let row=[],field='',quote=false,data=String(text).replace(/^\uFEFF/,'');
  for(let i=0;i<data.length;i++){const ch=data[i];if(quote){if(ch==='"'){if(data[i+1]==='"'){field+='"';i++;}else quote=false;}else field+=ch;}else if(ch==='"'&&field==='')quote=true;else if(ch===','){row.push(field);field='';}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&data[i+1]==='\n')i++;row.push(field);rows.push(row);field='';row=[];}else field+=ch;}
  if(quote)throw new Error('Unclosed CSV quotation.');
  if(field||row.length){row.push(field);rows.push(row);}return rows.filter(r=>r.some(x=>str(x)));
}
const companyColumns=['name','location','industry','website','hrEmail','careerEmail','mainEmail','careersUrl','source','phone'];
function decodeCompanies(text){
  const [head,...rows]=csvRows(text);if(!head||!head.includes('name')||!head.includes('location'))throw new Error('CSV must have name and location columns.');
  if(new Set(head).size!==head.length)throw new Error('Duplicate CSV headers.');
  const valid=[],errors=[];rows.forEach((row,i)=>{try{if(row.length!==head.length)throw new Error('Column count mismatch.');const c={};for(const k of companyColumns){c[k]=row[head.indexOf(k)]||'';}valid.push(verifyCompany(c));}catch(e){errors.push('Row '+(i+2)+': '+e.message);}});return {valid,errors};
}
function csvCell(value){let s=String(value??'');if(/^[\s]*[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function encodeCompanies(records){return [companyColumns.join(','),...records.map(r=>companyColumns.map(k=>csvCell(r[k])).join(','))].join('\r\n');}
// Quota lab: only synthetic records, separate from real/local resume files.
// Canonical structure excludes runtime location; includes owner, id, revision, priority, timestamp and value.
const canonical=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canonical).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
function recordBytes(r){return utf8(canonical({owner:r.owner,id:r.id,priority:r.priority,revision:r.revision,created:r.created,value:r.value}));}
function usage(records){const p={P1:0,P2:0,P3:0};for(const r of records)p[r.priority]+=recordBytes(r);return {...p,total:p.P1+p.P2+p.P3,remaining:LIMIT-p.P1-p.P2-p.P3};}
function quotaRecord(owner,id,priority,size,created=0,revision=1){
  const r={owner,id,priority,revision,created,value:''};
  const fill=size-recordBytes(r);if(fill<0)throw new Error('Record size below metadata overhead.');r.value='x'.repeat(fill);return r;
}
function validateRecord(r,owner){if(!r||r.owner!==owner||!str(r.id)||!['P1','P2','P3'].includes(r.priority)||!Number.isInteger(r.revision)||r.revision<1||typeof r.value!=='string')throw new Error('Invalid synthetic record or ownership.');}
function planWrite(cloud,incoming,{owner,expectedRevision=0,deviceOnline=true,deviceCapacity=Infinity}={}){
  validateRecord(incoming,owner);
  for(const r of cloud)validateRecord(r,owner);
  if(new Set(cloud.map(r=>r.id)).size!==cloud.length)throw new Error('Duplicate cloud keys.');
  const previous=cloud.find(r=>r.id===incoming.id);
  if((previous?.revision||0)!==expectedRevision||incoming.revision!==expectedRevision+1)throw new Error('Revision conflict.');
  if(previous&&previous.priority!==incoming.priority)throw new Error('Cannot change priority.');
  const retained=cloud.filter(r=>r.id!==incoming.id);
  const before=usage(cloud), after=usage([...retained,incoming]), need=Math.max(0,after.total-LIMIT);
  if(!need)return {owner,incoming:clone(incoming),expectedRevision,candidates:[],base:canonical(cloud),need:0,kind:'commit'};
  const candidates=[];let moved=0;
  for(const r of retained.filter(r=>r.priority!=='P1').sort((a,b)=>(a.priority===b.priority?a.created-b.created:a.priority==='P3'?-1:1))){if(moved>=need)break;candidates.push(clone(r));moved+=recordBytes(r);}
  if(moved<need||!deviceOnline||moved>deviceCapacity)return {owner,kind:'blocked',reason:moved<need?'P1 capacity protected; quota exceeded':!deviceOnline?'Device offline; no cloud release':'Device capacity insufficient; no cloud release',need,base:canonical(cloud)};
  return {owner,incoming:clone(incoming),expectedRevision,candidates,base:canonical(cloud),need,kind:'copy-then-ack'};
}
function commitWrite(cloud,plan,copies=[]){
  if(plan.kind==='blocked')throw new Error(plan.reason);
  if(canonical(cloud)!==plan.base)throw new Error('Cloud changed; replan before committing.');
  const ids=new Set();
  for(const c of plan.candidates){
    if(c.priority==='P1')throw new Error('P1 cannot be migrated.');
    const copy=copies.find(r=>r.id===c.id);
    if(!copy||canonical(copy)!==canonical(c)||ids.has(c.id))throw new Error('Copy acknowledgement failed; cloud retained.');
    ids.add(c.id);
  }
  const result=[...cloud.filter(r=>r.id!==plan.incoming.id&&!ids.has(r.id)),clone(plan.incoming)];
  for(const r of result)validateRecord(r,plan.owner);
  if(usage(result).total>LIMIT)throw new Error('Quota exceeded; cloud retained.');
  return result;
}
function seedQuota(owner){return [quotaRecord(owner,'profile','P1',250000,0),quotaRecord(owner,'saved-jobs','P2',400000,1),...Array.from({length:6},(_,i)=>quotaRecord(owner,'cache-'+(i+1),'P3',50000,2+i))];}
function workspaceKey(id){if(!['demo-a','demo-b','legacy'].includes(id))throw new Error('Unknown local demo workspace.');return id==='legacy'?'ajua-careers-draft':'ajua-careers-v03-'+id;}
const api={LIMIT,normalize,utf8,httpUrl,canonicalJob,jobDuplicate,companyKey,validEmail,selectContact,verifyCompany,filterJobs,skillMatch,makeDraft,transitions,transition,decodeCompanies,encodeCompanies,canonical,recordBytes,usage,quotaRecord,planWrite,commitWrite,seedQuota,workspaceKey};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AjuaCore=api;
})(globalThis);
