/* V0.6.1 synthetic loopback client. No real authentication or external connections. */
(function(root){
'use strict';
const labels=['demo-a','demo-b'];
const clone=x=>structuredClone(x);
const utf8=x=>new TextEncoder().encode(x);
async function sha256(text){
  const hash=await root.crypto.subtle.digest('SHA-256',utf8(text));
  return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
}
function failure(code,message){const e=new Error(message);e.code=code;return e;}
function indexedStore(workspace){
  if(!labels.includes(workspace))throw failure('INVALID_WORKSPACE','Choose a fictional workspace.');
  const name='ajua-v061-demo-sync-'+workspace;
  async function open(){
    return new Promise((resolve,reject)=>{
      if(!root.indexedDB)return reject(failure('DEVICE_STORAGE','IndexedDB unavailable; no transfer attempted.'));
      const req=root.indexedDB.open(name,1);
      req.onupgradeneeded=()=>req.result.createObjectStore('items',{keyPath:'id'});
      req.onerror=()=>reject(req.error);req.onblocked=()=>reject(failure('DEVICE_STORAGE','Close other demo tabs and retry.'));
      req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();resolve(req.result);};
    });
  }
  async function txn(mode,work){
    const db=await open();
    try{return await new Promise((resolve,reject)=>{
      let tx;
      // Request strict flush semantics where supported; browser eviction remains possible.
      try{tx=db.transaction('items',mode,mode==='readwrite'?{durability:'strict'}:undefined);}
      catch(e){if(!(e instanceof TypeError))return reject(e);tx=db.transaction('items',mode);}
      let result;tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(tx.error||failure('DEVICE_STORAGE','Storage transaction aborted.'));
      tx.onerror=()=>reject(tx.error||failure('DEVICE_STORAGE','Storage transaction failed.'));
      try{const req=work(tx.objectStore('items'));req.onsuccess=()=>{result=req.result;};}catch(e){tx.abort();reject(e);}
    });}finally{db.close();}
  }
  // Insert only absent copies in one transaction; never replace a journal or copy.
  async function addCopies(copies){
    const db=await open();
    try{return await new Promise((resolve,reject)=>{
      let tx;try{tx=db.transaction('items','readwrite',{durability:'strict'});}
      catch(e){if(!(e instanceof TypeError))return reject(e);tx=db.transaction('items','readwrite');}
      const st=tx.objectStore('items');let added=0,skipped=0,problem=null;
      tx.oncomplete=()=>resolve({added,skipped});
      tx.onabort=()=>reject(problem||tx.error||failure('DEVICE_STORAGE','Archive import aborted.'));
      for(const copy of copies){
        const r=st.get(copy.id);
        r.onsuccess=()=>{
          const existing=r.result;
          if(existing){
            if(['id','type','owner','deviceId','kind','key','revision','bytes','sha256','payload'].some(k=>existing[k]!==copy[k])){
              problem=failure('COPY_CONFLICT','Existing archive copy differs; nothing imported.');tx.abort();return;
            }
            skipped++;
          }else{st.add(copy);added++;}
        };
      }
    });}finally{db.close();}
  }
  return {addCopies,get:id=>txn('readonly',s=>s.get(id)),put:value=>txn('readwrite',s=>s.put(value)),all:()=>txn('readonly',s=>s.getAll())};
}
const copyId=i=>'copy:'+i.kind+':'+i.key+':'+i.revision+':'+i.sha256;
function createClient({workspace,store=indexedStore(workspace),fetchImpl=root.fetch.bind(root),base='',uuid=()=>root.crypto.randomUUID(),hash=sha256}={}){
  if(!labels.includes(workspace))throw failure('INVALID_WORKSPACE','Choose a fictional workspace.');
  const owner='v05-'+workspace,deviceId='browser-'+workspace;
  if(base&&!/^http:\/\/127\.0\.0\.1:\d+$/.test(base))throw failure('LOCAL_ONLY','Only loopback demo base permitted.');
  async function request(method,path,body){
    if(!path.startsWith('/')||path.startsWith('//')||path.includes('..')||path.includes('%'))throw failure('INVALID_ROUTE','Invalid local demo route.');
    let response;
    try{response=await fetchImpl(base+'/demo-api'+path,{method,headers:{'X-Ajua-Demo':'v05','X-Ajua-Demo-Workspace':workspace,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),cache:'no-store',redirect:'error',credentials:'omit'});}
    catch{throw failure('BACKEND_UNAVAILABLE','Loopback backend unavailable; journal retained. Retry when running.');}
    let result;try{result=await response.json();}catch{throw failure('BAD_RESPONSE','Invalid backend response; retry with same request.');}
    if(!response.ok)throw failure(result?.code||'BACKEND_ERROR',result?.message||'Local backend rejected operation.');
    if(!result||typeof result!=='object'||Array.isArray(result))throw failure('BAD_RESPONSE','Invalid backend response; retry with same request.');
    return result;
  }
  const keyPattern=/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,95}$/;
  const shaPattern=/^[a-f0-9]{64}$/;
  const planPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
  const validReceipt=i=>i&&typeof i==='object'&&typeof i.kind==='string'&&/^[a-z_]+$/.test(i.kind)&&typeof i.key==='string'&&keyPattern.test(i.key)&&
    Number.isSafeInteger(i.revision)&&i.revision>0&&Number.isSafeInteger(i.bytes)&&i.bytes>0&&i.bytes<=1000000&&typeof i.sha256==='string'&&shaPattern.test(i.sha256);
  const receiptOf=i=>({kind:i.kind,key:i.key,revision:i.revision,bytes:i.bytes,sha256:i.sha256});
  const recordKey=i=>i.kind+'/'+i.key;
  function sameReceipt(a,b){return validReceipt(a)&&validReceipt(b)&&Object.keys(receiptOf(a)).every(k=>a[k]===b[k]);}
  function planManifest(op,result=op.result){
    if(!result||result.state!=='pending'||typeof result.planId!=='string'||!planPattern.test(result.planId)||
      (op.planId&&result.planId!==op.planId)||result.destinationDeviceId!==deviceId||
      !validReceipt(result.incoming)||result.incoming.kind!==op.kind||result.incoming.key!==op.key||result.incoming.revision!==op.expectedRevision+1||
      !Array.isArray(result.items)||!result.items.length||
      result.items.some(i=>!validReceipt(i)||i.location!=='cloud'||!['P2','P3'].includes(i.priority)||recordKey(i)===recordKey(result.incoming))||
      new Set(result.items.map(recordKey)).size!==result.items.length)
      throw failure('BAD_RESPONSE','Invalid pending plan manifest; journal retained, retry the same request.');
    return result.items;
  }
  function requireManifest(expected,actual){
    if(!Array.isArray(actual)||actual.length!==expected.length||actual.some(i=>!validReceipt(i))||
      new Set(actual.map(recordKey)).size!==actual.length||expected.some(e=>!actual.some(i=>sameReceipt(i,e))))
      throw failure('COPY_INTEGRITY','Copy or receipt manifest incomplete, duplicated or changed; no new commit attempted.');
  }
  function requireCommitted(result,op,state='committed'){
    const record=result?.record,revision=state==='restored'?op.receipt.revision:op.expectedRevision+1;
    if(result?.state!==state||!validReceipt(record)||record.kind!==op.kind||record.key!==op.key||record.revision!==revision||record.location!=='cloud'||
      (state==='restored'&&!sameReceipt(record,op.receipt))||
      (state==='committed'&&op.planId&&!sameReceipt(record,op.result?.incoming)))
      throw failure('BAD_RESPONSE','Unexpected backend result; retry the same request before treating it as completed.');
  }
  const validate=async i=>{
    if(!validReceipt(i)||typeof i.payload!=='string'||utf8(i.payload).length!==i.bytes||await hash(i.payload)!==i.sha256)
      throw failure('COPY_INTEGRITY','Device read-back hash or byte count mismatch; cloud retained.');
    let envelope;try{envelope=JSON.parse(i.payload);}catch{throw failure('COPY_INTEGRITY','Invalid copied payload.');}
    if(!envelope||envelope.owner!==owner||envelope.kind!==i.kind||envelope.key!==i.key||envelope.revision!==i.revision||!['P2','P3'].includes(envelope.priority))
      throw failure('COPY_INTEGRITY','Copy envelope does not match owner or record.');
    return receiptOf(i);
  };
  async function save(op){
    await store.put(clone(op));
    const persisted=await store.get(op.id);
    if(!persisted||JSON.stringify(persisted)!==JSON.stringify(op))throw failure('JOURNAL_READBACK','Operation journal readback mismatch; inspect local storage before retry.');
    return op;
  }
  async function load(id){const op=await store.get(id);if(!op||op.type!=='operation'||op.owner!==owner)throw failure('JOURNAL_NOT_FOUND','Local journal entry missing.');return op;}
  async function error(op,e){
    op.error=e.code||'DEVICE_STORAGE';op.message=e.message||'Operation failed; data retained.';
    // Keep phase, incoming data and idempotency IDs unchanged after failure.
    try{await save(op);}catch(journalError){e.journalError=journalError.code||'DEVICE_STORAGE';e.message+='; journal status update also failed: '+journalError.message;}throw e;
  }
  async function submit(op){
    try{
      if(op.phase==='done'||op.phase==='aborted')return op;
      if(op.type!=='operation'||op.action!=='write')throw failure('INVALID_OPERATION','Invalid write.');
      if(op.planId)return op;
      const result=await request('PUT','/v1/records/'+op.kind+'/'+op.key,{data:op.data,expectedRevision:op.expectedRevision,idempotencyKey:op.requestKey,destinationDeviceId:deviceId});
      if(result.state==='pending')planManifest(op,result);else requireCommitted(result,op);
      op.phase=result.state==='pending'?'pending':'done';op.planId=result.planId||null;op.result=result;op.error=null;op.message=null;
      return await save(op);
    }catch(e){return error(op,e);}
  }
  async function queue(kind,key,data,expectedRevision){
    if(!/^[a-z_]+$/.test(kind)||!/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,95}$/.test(key)||!Number.isSafeInteger(expectedRevision)||expectedRevision<0)
      throw failure('VALIDATION','Invalid record or expected revision.');
    const txid=uuid(),op={id:'op:'+txid,type:'operation',action:'write',owner,kind,key,data:clone(data),expectedRevision,requestKey:'write-'+txid,commitKey:'commit-'+txid,phase:'prepared',created:Date.now()};
    // Persist BEFORE first request. Storage failure means no backend request.
    await save(op);return submit(op);
  }
  async function readCopy(receipt){
    const i=await store.get(copyId(receipt));
    if(!i||i.type!=='copy'||i.owner!==owner||i.deviceId!==deviceId)throw failure('COPY_MISSING','Durable device copy missing. No new cloud release.');
    const verified=await validate(i);
    if(Object.keys(verified).some(k=>verified[k]!==receipt[k]))throw failure('COPY_INTEGRITY','Stored copy differs from receipt.');
    return i;
  }
  async function complete(id){
    const op=await load(id);
    if(op.phase==='done')return op;
    if(!op.planId||!['pending','commit-ready'].includes(op.phase))throw failure('NO_PLAN','Retry the write first, or stage a new plan.');
    try{
      const expected=planManifest(op);
      if(op.phase!=='commit-ready'){
        const response=await request('GET','/v1/storage/plans/'+op.planId+'/copy');
        if(response.planId!==op.planId)throw failure('COPY_INTEGRITY','Invalid plan response.');
        requireManifest(expected,response.items);
        const receipts=[];
        for(const i of response.items){
          const receipt=await validate(i);
          await store.put({...i,id:copyId(i),type:'copy',owner,deviceId,planId:op.planId,created:Date.now()});
          await readCopy(receipt); // separate completed IndexedDB transaction, exact readback.
          const ack=await request('POST','/v1/storage/plans/'+op.planId+'/ack',receipt);
          if(ack.state!=='acknowledged')throw failure('BAD_RESPONSE','Acknowledgement response invalid; retry without release.');
          receipts.push(receipt);
        }
        op.receipts=receipts;op.phase='commit-ready';await save(op);
      }
      // On reload or ambiguous commit response, verify persisted copies again,
      // then retry same commit key directly (server idempotency handles prior success).
      requireManifest(expected,op.receipts);
      for(const receipt of op.receipts)await readCopy(receipt);
      const result=await request('POST','/v1/storage/plans/'+op.planId+'/commit',{data:op.data,idempotencyKey:op.commitKey});
      requireCommitted(result,op);
      op.phase='done';op.result=result;op.error=null;op.message=null;return await save(op);
    }catch(e){return error(op,e);}
  }
  async function abort(id){
    const op=await load(id);if(!op.planId||!['pending','commit-ready'].includes(op.phase))throw failure('NO_PLAN','No pending local plan.');
    try{const result=await request('POST','/v1/storage/plans/'+op.planId+'/abort',{});if(result.state!=='aborted')throw failure('BAD_RESPONSE','Unexpected abort response; retry.');op.phase='aborted';op.error=null;op.message='Incoming data and any copies retained.';return await save(op);}
    catch(e){return error(op,e);}
  }
  async function submitRestore(op){
    if(op.phase==='done')return op;
    try{
      const copy=await readCopy(op.receipt);
      const result=await request('POST','/v1/storage/restore',{kind:copy.kind,key:copy.key,revision:copy.revision,payload:copy.payload,idempotencyKey:op.requestKey});
      requireCommitted(result,op,'restored');
      op.phase='done';op.result=result;op.error=null;op.message=null;return await save(op);
    }catch(e){return error(op,e);}
  }
  async function restore(receipt){
    const copy=await readCopy(receipt),txid=uuid();
    const op={id:'op:'+txid,type:'operation',action:'restore',owner,kind:copy.kind,key:copy.key,receipt:await validate(copy),requestKey:'restore-'+txid,phase:'prepared',created:Date.now()};
    await save(op);return submitRestore(op);
  }
  async function retry(id){const op=await load(id);if(op.phase==='done'||op.phase==='aborted')return op;
    if(op.action==='restore')return submitRestore(op);return op.planId?complete(id):submit(op);}
  async function checkedCopies(copies){
    if(!Array.isArray(copies)||copies.length>500)throw failure('VALIDATION','Invalid archive manifest or too many copies (max 500).');
    const ids=new Set(),out=[];let bytes=0;
    for(const c of copies){
      const fields=['id','type','owner','deviceId','kind','key','revision','bytes','sha256','payload','planId','created'];
      if(!c||Object.keys(c).length!==fields.length||fields.some(k=>!Object.hasOwn(c,k))||c.type!=='copy'||c.owner!==owner||c.deviceId!==deviceId||
       c.id!==copyId(c)||ids.has(c.id)||typeof c.planId!=='string'||!planPattern.test(c.planId)||!Number.isSafeInteger(c.created)||c.created<0)
        throw failure('COPY_INTEGRITY','Invalid or cross-workspace archive copy.');
      await validate(c);
      bytes+=c.bytes;if(bytes>28*1024*1024)throw failure('VALIDATION','Archive backup exceeds size limit.');
      ids.add(c.id);out.push(clone(c));
    }
    return out;
  }
  async function exportCopies(){return checkedCopies((await local()).copies);}
  async function importCopies(copies){
    const valid=await checkedCopies(copies);
    if(typeof store.addCopies!=='function')throw failure('DEVICE_STORAGE','Atomic archive import unavailable; nothing imported.');
    const result=await store.addCopies(valid);
    for(const c of valid)await readCopy(c);
    return result;
  }
  async function local(){const items=(await store.all()).filter(i=>i.owner===owner);return {operations:items.filter(i=>i.type==='operation').sort((a,b)=>b.created-a.created),copies:items.filter(i=>i.type==='copy')};}
  return {workspace,deviceId,request,queue,complete,abort,retry,restore,local,exportCopies,importCopies,
    sync:()=>request('GET','/v1/sync'),device:()=>request('GET','/device'),
    setDevice:(online,capacity)=>request('POST','/device',{online,capacity}),
    seed:()=>request('POST','/lab/seed',{}),
    getRecord:(kind,key)=>request('GET','/v1/records/'+kind+'/'+key),
    abortOrphan:plan=>request('POST','/v1/storage/plans/'+plan+'/abort',{})};
}
const api={createClient,indexedStore,sha256,copyId};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AjuaDemo=api;
})(globalThis);
