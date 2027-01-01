/* V0.6 device-owned encrypted backups. No HTTP, no account credentials. */
(function(root){
'use strict';
const FORMAT='AJUA-device-backup-v1', ITERATIONS=600000;
const MAX_PLAIN=40*1024*1024, MAX_FILE=25*1024*1024, MAX_ENVELOPE=56*1024*1024, MAX_ITEMS=500;
const utf8=s=>new TextEncoder().encode(s);
const validScope=(workspace,kind)=>['demo-a','demo-b'].includes(workspace)&&['resumes','archive'].includes(kind);
function fail(message){throw new Error(message);}
function keys(v,expected){return v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join(',')===expected.split(',').sort().join(',');}
function password(pass){if(typeof pass!=='string'||pass.length<12||pass.length>256)fail('Use a local backup passphrase of 12–256 characters.');return utf8(pass);}
function b64(v){let s='';for(let i=0;i<v.length;i+=0x8000)s+=String.fromCharCode(...v.subarray(i,i+0x8000));return btoa(s);}
function unb64(s,max){
 if(typeof s!=='string'||s.length>4*Math.ceil(max/3)||s.length%4||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))fail('Invalid backup encoding.');
 let raw;try{raw=atob(s);}catch{fail('Invalid backup encoding.');}
 if(raw.length>max)fail('Backup length exceeds limit.');
 const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
 if(b64(bytes)!==s)fail('Noncanonical backup encoding.');
 return bytes;
}
async function hash(bytes){return Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');}
async function derive(pass,salt){
 const raw=password(pass);
 try{const k=await root.crypto.subtle.importKey('raw',raw,'PBKDF2',false,['deriveKey']);
 return await root.crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:ITERATIONS},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
 finally{raw.fill(0);}
}
const aad=(workspace,kind)=>utf8(FORMAT+'|'+workspace+'|'+kind+'|'+ITERATIONS);
async function seal(workspace,kind,data,pass){
 if(!validScope(workspace,kind))fail('Unknown backup scope.');
 const probe=password(pass);probe.fill(0);
 const plain=utf8(JSON.stringify({workspace,kind,data}));
 if(plain.length>MAX_PLAIN)fail('Backup exceeds 40 MiB encoded payload limit.');
 const salt=root.crypto.getRandomValues(new Uint8Array(16)),iv=root.crypto.getRandomValues(new Uint8Array(12));
 const key=await derive(pass,salt);
 try{const ct=await root.crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(workspace,kind),tagLength:128},key,plain);
 const out=JSON.stringify({format:FORMAT,workspace,kind,iterations:ITERATIONS,salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ct))});
 if(utf8(out).length>MAX_ENVELOPE)fail('Backup file too large.');
 return out;}finally{plain.fill(0);}
}
async function open(workspace,kind,text,pass){
 if(!validScope(workspace,kind))fail('Unknown backup scope.');
 if(typeof text!=='string'||text.length>MAX_ENVELOPE||utf8(text).length>MAX_ENVELOPE)fail('Backup file too large.');
 let v;try{v=JSON.parse(text);}catch{fail('Invalid backup file.');}
 if(!keys(v,'format,workspace,kind,iterations,salt,iv,ciphertext')||v.format!==FORMAT||v.iterations!==ITERATIONS)fail('Unsupported backup format.');
 if(v.workspace!==workspace||v.kind!==kind)fail('Backup belongs to a different demo workspace or data type.');
 const salt=unb64(v.salt,16),iv=unb64(v.iv,12),ct=unb64(v.ciphertext,MAX_PLAIN+16);
 if(salt.length!==16||iv.length!==12||ct.length<16)fail('Invalid backup header.');
 const key=await derive(pass,salt);
 let plain;try{plain=new Uint8Array(await root.crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad(workspace,kind),tagLength:128},key,ct));}
 catch{fail('Incorrect passphrase or damaged backup. No records imported.');}
 try{
 const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain));
 if(!keys(data,'workspace,kind,data')||data.workspace!==workspace||data.kind!==kind)fail('Backup scope mismatch.');
 return data.data;
 }finally{plain.fill(0);}
}
const validId=s=>typeof s==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s);
function validName(s){return typeof s==='string'&&s.length>0&&s.length<=255&&!/[\\/\u0000-\u001f\u007f]/.test(s)&&s!=='.'&&s!=='..';}
async function packResumes(snapshot){
 const {files,primary}=snapshot;
 if(!Array.isArray(files)||files.length>MAX_ITEMS)fail('Backup supports at most 500 resume records per file.');
 if(files.reduce((n,f)=>n+(f.blob?.size||0),0)>MAX_PLAIN*0.70)fail('Resume originals exceed the backup size limit; download originals separately.');
 if(files.reduce((n,f)=>n+utf8(f.reviewedText||'').length,0)>MAX_PLAIN)fail('Reviewed text exceeds backup size limit.');
 const entries=[];
 for(const f of files){
  if(!f.blob||f.blob.size!==f.size||f.size>MAX_FILE)fail('Original missing or exceeds the backup file size limit.');
  const bytes=new Uint8Array(await f.blob.arrayBuffer());
  entries.push({id:f.id,name:f.name,type:f.type,size:f.size,created:f.created,reviewedText:f.reviewedText,sha256:await hash(bytes),original:b64(bytes)});
 }
 return {files:entries,primary};
}
async function unpackResumes(data,validateFile,validateText){
 if(!keys(data,'files,primary')||!Array.isArray(data.files)||data.files.length>MAX_ITEMS)fail('Invalid resume manifest.');
 const files=[],seen=new Set();let size=0;
 for(const f of data.files){
  if(!keys(f,'id,name,type,size,created,reviewedText,sha256,original')||!validId(f.id)||seen.has(f.id)||!validName(f.name)||!['PDF','DOCX'].includes(f.type)||
  !Number.isSafeInteger(f.size)||f.size<4||f.size>MAX_FILE||!Number.isSafeInteger(f.created)||f.created<0||typeof f.reviewedText!=='string'||validateText(f.reviewedText)!==f.reviewedText||!(/^[a-f0-9]{64}$/).test(f.sha256))fail('Invalid resume manifest record.');
  size+=f.size;if(size>MAX_PLAIN*0.70)fail('Backup originals exceed limit.');
  const raw=unb64(f.original,MAX_FILE);
  if(raw.length!==f.size||await hash(raw)!==f.sha256)fail('Resume original integrity mismatch.');
  const blob=new File([raw],f.name,{type:f.type==='PDF'?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  if(await validateFile(blob)!==f.type)fail('Resume file type mismatch.');
  seen.add(f.id);files.push({id:f.id,name:f.name,type:f.type,size:f.size,created:f.created,reviewedText:f.reviewedText,blob});
 }
 if(data.primary!==null&&!files.some(f=>f.id===data.primary&&f.reviewedText))fail('Invalid primary resume reference.');
 return {files,primary:data.primary};
}
const api={FORMAT,MAX_ENVELOPE,MAX_FILE,MAX_ITEMS,seal,open,packResumes,unpackResumes,validName};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AjuaBackup=api;
})(globalThis);
