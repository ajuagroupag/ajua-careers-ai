/* Device-only development vault. No network calls or credentials. */
(function(root){
  'use strict';
  const BASE='ajua-careers-device-v061-demo-only', STORE='resumes', META='meta';
  function forWorkspace(workspace='legacy'){
  if(!['legacy','demo-a','demo-b','cloud'].includes(workspace))throw new Error('Unknown vault workspace.');
  const DB=workspace==='legacy'?BASE:BASE+'-'+workspace;
  const MAX_FILE_BYTES=25*1024*1024;
  const MAX_TEXT_BYTES=200000; // provisional bound for reviewed text in draft
  const bytes=value=>new TextEncoder().encode(String(value)).length;
  const formatBytes=n=>n<1000?n+' B':n<1000000?(n/1000).toFixed(1)+' KB':(n/1000000).toFixed(2)+' MB';
  async function validateFile(file){
    if(!file || !file.name || file.size<4) throw new Error('Choose a non-empty PDF or DOCX file.');
    if(file.size>MAX_FILE_BYTES)throw new Error('Original exceeds the 25 MiB per-file demo safety limit.');
    if(file.name.length>255||/[\\/\u0000-\u001f\u007f]/.test(file.name))throw new Error('Invalid original filename.');
    const name=file.name.toLowerCase(), sig=new Uint8Array(await file.slice(0,5).arrayBuffer());
    if(name.endsWith('.pdf') && String.fromCharCode(...sig)==='%PDF-') return 'PDF';
    if(name.endsWith('.docx') && sig[0]===80 && sig[1]===75 && sig[2]===3 && sig[3]===4){
      const reader=typeof module!=='undefined'&&module.exports?require('../dist/resume-reader.js'):root.AjuaResumeReader;
      await reader.readDocumentXml(file);return 'DOCX';
    }
    throw new Error('File extension and basic PDF/DOCX signature must match.');
  }
  function validateText(value){
    const text=String(value??'').trim();
    if(bytes(text)>MAX_TEXT_BYTES) throw new Error('Reviewed text is above the draft limit of 200 KB. Shorten it.');
    return text;
  }
  function open(){
    return new Promise((resolve,reject)=>{
      if(!root.indexedDB){reject(new Error('IndexedDB is unavailable in this browser.'));return;}
      const req=root.indexedDB.open(DB,1);
      req.onupgradeneeded=()=>{const db=req.result;db.createObjectStore(STORE,{keyPath:'id'});db.createObjectStore(META,{keyPath:'key'});};
      req.onerror=()=>reject(req.error||new Error('Unable to open device vault.'));
      req.onblocked=()=>reject(new Error('Close other draft tabs and retry.'));
      req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>db.close();resolve(db);};
    });
  }
  async function transaction(stores,mode,work){
    const db=await open();
    try{return await new Promise((resolve,reject)=>{
      let tx;try{tx=db.transaction(stores,mode,mode==='readwrite'?{durability:'strict'}:undefined);}catch(e){if(!(e instanceof TypeError))throw e;tx=db.transaction(stores,mode);}
      let result,requestError;
      const rejectChange=reason=>{requestError=new Error(reason);tx.abort();};
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(tx.error||requestError||new Error('Vault update was aborted.'));
      tx.onerror=e=>{requestError=e.target?.error||tx.error||new Error('Device storage error.');};
      const set=value=>{result=value;};
      try{work(tx,set,rejectChange);}catch(e){try{tx.abort();}catch{}reject(e);}
    });}finally{db.close();}
  }
  function inspect(){return transaction([STORE,META],'readonly',(tx,set)=>{
    const a=tx.objectStore(STORE).getAll(), b=tx.objectStore(META).get('primary');
    let files,primary,ready=0;
    const finish=()=>{if(++ready===2)set({files:files.sort((x,y)=>y.created-x.created),primary:primary?.id||null});};
    a.onsuccess=()=>{files=a.result;finish();};b.onsuccess=()=>{primary=b.result;finish();};
  });}
  async function add(file){
    const type=await validateFile(file);
    const item={id:root.crypto.randomUUID(),name:file.name,size:file.size,type,blob:file,reviewedText:'',created:Date.now()};
    return transaction([STORE],'readwrite',(tx,set)=>{tx.objectStore(STORE).add(item);set(item.id);});
  }
  async function get(id){return transaction([STORE],'readonly',(tx,set)=>{
    const req=tx.objectStore(STORE).get(id);req.onsuccess=()=>set(req.result);
  });}
  // Both comparisons and writes must run in the same IndexedDB transaction.
  async function updateText(id,value,makePrimary=false,expected){
    const text=validateText(value);
    if(makePrimary&&!text)throw new Error("Primary text cannot be empty.");
    if(!expected || typeof expected.reviewedText!=='string' || !Object.hasOwn(expected,'primary'))
      throw new Error('Reopen the original before saving reviewed text.');
    return transaction([STORE,META],'readwrite',(tx,set,abort)=>{
      const store=tx.objectStore(STORE),meta=tx.objectStore(META),req=store.get(id);
      req.onsuccess=()=>{
        if(!req.result || req.result.reviewedText!==expected.reviewedText){
          abort('Original or reviewed text changed. Keep a copy of your edits and reopen the original.');return;
        }
        const current=meta.get('primary');
        current.onsuccess=()=>{
          const primary=current.result?.id||null;
          if(primary!==expected.primary){
            abort('Primary changed in another tab. Keep a copy of your edits and reopen the review.');return;
          }
          store.put({...req.result,reviewedText:text});
          if(makePrimary)meta.put({key:'primary',id});
          else if(!text && primary===id)meta.delete('primary');
          set(true);
        };
      };
    });
  }
  async function choosePrimary(id,expectedPrimary=undefined){
    return transaction([STORE,META],'readwrite',(tx,set)=>{
      const r=tx.objectStore(STORE).get(id);
      r.onsuccess=()=>{if(!r.result?.reviewedText?.trim()){tx.abort();return;}const meta=tx.objectStore(META),current=meta.get('primary');current.onsuccess=()=>{if(expectedPrimary!==undefined&&(current.result?.id||null)!==expectedPrimary){tx.abort();return;}meta.put({key:'primary',id});set(true);};};
    });
  }
  function remove(id){return transaction([STORE,META],'readwrite',(tx,set)=>{
    tx.objectStore(STORE).delete(id);const meta=tx.objectStore(META),req=meta.get('primary');
    req.onsuccess=()=>{if(req.result?.id===id)meta.delete('primary');set(true);};
  });}
  function clear(){return transaction([STORE,META],'readwrite',(tx,set)=>{tx.objectStore(STORE).clear();tx.objectStore(META).clear();set(true);});}
  // Only validated backup entries from the same workspace are passed here.
  // All adds and the primary pointer change happen in one transaction.
  // IndexedDB add() aborts the transaction on any existing ID, including races.
  async function importResumes(snapshot){
    const {files,primary}=snapshot;
    let result;try{result=await transaction([STORE,META],'readwrite',(tx,set)=>{
      const store=tx.objectStore(STORE),meta=tx.objectStore(META),req=meta.get('primary');
      req.onsuccess=()=>{
        const existing=req.result?.id||null;
        for(const f of files)store.add(f);
        if(!existing&&primary)meta.put({key:'primary',id:primary});
        set({added:files.length,primary:existing||primary,keptExistingPrimary:!!existing});
      };
    });}catch(e){if(e.name==='ConstraintError')throw new Error('Duplicate resume ID; import transaction aborted. No existing original overwritten.');throw e;}
    // Separate readback: do not claim recovery if bytes or metadata differ.
    const verified=await inspect();
    if(verified.primary!==result.primary)throw new Error('Primary pointer changed after import; inspect the vault.');
    for(const f of files){
      const r=verified.files.find(i=>i.id===f.id);
      if(!r||['name','size','type','created','reviewedText'].some(k=>r[k]!==f[k]))throw new Error('Import metadata readback mismatch; inspect the vault.');
      const a=new Uint8Array(await r.blob.arrayBuffer()),b=new Uint8Array(await f.blob.arrayBuffer());
      if(a.length!==b.length||a.some((v,i)=>v!==b[i]))throw new Error('Import original readback mismatch; inspect the vault.');
    }
    return result;
  }
  const api={MAX_FILE_BYTES,MAX_TEXT_BYTES,bytes,formatBytes,validateFile,validateText,inspect,add,get,updateText,choosePrimary,remove,clear,importResumes};
  return api;
  }
  const api={...forWorkspace('legacy'),forWorkspace};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AjuaVault=api;
})(globalThis);
