/* Bounded device-only DOCX main document extraction; no remote requests. */
(function(root){
'use strict';
const MAX_ZIP=25*1024*1024, MAX_XML=2*1024*1024, MAX_ENTRIES=2000;
function crc32(bytes){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
async function readDocumentXml(file){
  if(!file||file.size>MAX_ZIP||file.size<22)throw new Error('DOCX extraction requires a document under 25 MiB.');
  const bytes=new Uint8Array(await file.arrayBuffer()), dv=new DataView(bytes.buffer);
  const u16=o=>dv.getUint16(o,true),u32=o=>dv.getUint32(o,true);
  const fail=()=>{throw new Error('Invalid or unsupported DOCX ZIP structure.');};
  let end=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===bytes.length){end=i;break;}
  if(end<0||u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10))fail();
  const count=u16(end+10), centralSize=u32(end+12), start=u32(end+16);
  if(count>MAX_ENTRIES||start+centralSize>end)fail();
  const entries=new Map();let p=start;
  for(let i=0;i<count;i++){
    if(p+46>start+centralSize||u32(p)!==0x02014b50)fail();
    const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),compressed=u32(p+20),size=u32(p+24),
      n=u16(p+28),extra=u16(p+30),comment=u16(p+32),offset=u32(p+42);
    const next=p+46+n+extra+comment;if(next>start+centralSize||u16(p+34)!==0)fail();
    const name=new TextDecoder().decode(bytes.subarray(p+46,p+46+n));
    if(entries.has(name))fail();
    entries.set(name,{flags,method,crc,compressed,size,offset});p=next;
  }
  if(!entries.has('[Content_Types].xml')||!entries.has('word/document.xml'))fail();
  const {flags,method,crc,compressed,size,offset}=entries.get('word/document.xml');
  if(flags&1||size>MAX_XML||compressed>MAX_XML||![0,8].includes(method)||offset+30>start||u32(offset)!==0x04034b50)fail();
  if(u16(offset+8)!==method||u16(offset+6)!==flags)fail();
  const dataStart=offset+30+u16(offset+26)+u16(offset+28);
  if(dataStart+compressed>start||new TextDecoder().decode(bytes.subarray(offset+30,offset+30+u16(offset+26)))!=='word/document.xml')fail();
  const raw=bytes.slice(dataStart,dataStart+compressed);let output;
  if(method===0){if(raw.length!==size)fail();output=raw;}
  else{
    if(typeof DecompressionStream!=='function')throw new Error('This browser cannot extract compressed DOCX; paste reviewed text instead.');
    const reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    const chunks=[];let total=0;
    try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_XML||total>size){await reader.cancel();fail();}chunks.push(value);}}finally{reader.releaseLock();}
    if(total!==size)fail();
    output=new Uint8Array(total);let i=0;for(const c of chunks){output.set(c,i);i+=c.length;}
  }
  if(crc32(output)!==crc)fail();
  const xml=new TextDecoder('utf-8',{fatal:true}).decode(output);
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw new Error('Unsupported XML declarations.');
  return xml;
}
function extractWordText(xml){
  if(typeof DOMParser!=='function')throw new Error('XML parser unavailable.');
  const tree=new DOMParser().parseFromString(xml,'application/xml');
  if(tree.querySelector('parsererror'))throw new Error('Invalid Word document XML.');
  const namespaces=['http://schemas.openxmlformats.org/wordprocessingml/2006/main','http://purl.oclc.org/ooxml/wordprocessingml/main'];
  const paragraphs=[];
  for(const ns of namespaces)for(const p of tree.getElementsByTagNameNS(ns,'p')){
    const text=Array.from(p.getElementsByTagNameNS(ns,'t')).map(t=>t.textContent).join('');
    if(text.trim())paragraphs.push(text);
  }
  if(!paragraphs.length)throw new Error('No main-document text found. Paste reviewed text manually.');
  return paragraphs.join('\n');
}
async function extract(file){return extractWordText(await readDocumentXml(file));}
const api={MAX_ZIP,MAX_XML,crc32,readDocumentXml,extractWordText,extract};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AjuaResumeReader=api;
})(globalThis);
