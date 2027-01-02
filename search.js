/* Source-linked AEV text navigation only. No numerical discovery or third-party queries. */
(function(root){
"use strict";
const groups={all:['chapter','verse','opening','footnote','appendix','book','page'],quran:['chapter','verse','opening'],footnote:['footnote'],appendix:['appendix'],book:['book'],page:['page']};
const kindLabel={verse:'Quran · numbered verse',opening:'Quran · unnumbered opening',chapter:'Quran · sura',footnote:'AEV footnote',appendix:'AEV appendix',book:'AEV front matter',page:'Website page'};
const safePath=/^(?:sura-\d{3}|appendix-\d{3}|index|start-here|quran|quran-chapters|evidence|verification|verification-register|appendices|contact|proclaiming-one-unified-religion|preface|introduction|aev-index)\.html(?:#v-\d+)?$/;
function normalize(s){return String(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');}
function parseQuery(s){
  const raw=s.trim();
  let m=/^(?:quran\s+)?(\d{1,3})\s*:\s*(\d{1,3})$/i.exec(raw);
  if(m)return {reference:[Number(m[1]),Number(m[2])],raw};
  m=/^(?:sura|surah|chapter)\s+(\d{1,3})$/i.exec(raw);
  if(m)return {chapter:Number(m[1]),raw};
  m=/^appendix\s+(\d{1,2})$/i.exec(raw);
  if(m)return {appendix:Number(m[1]),raw};
  const exact=/^"[^"]+"$/.test(raw);
  const normalized=normalize(raw);
  return {raw,normalized,exact,words:[...new Set(normalized.split(' ').filter(Boolean))]};
}
function includesWhole(text, term){return (' '+text+' ').includes(' '+term+' ');}
function rank(row,q){
  const [title,url,text]=row;
  if(q.reference){const [s,v]=q.reference;return url===`sura-${String(s).padStart(3,'0')}.html#v-${v}`?100:0;}
  if(q.chapter!==undefined)return url===`sura-${String(q.chapter).padStart(3,'0')}.html`?100:0;
  if(q.appendix!==undefined)return url===`appendix-${String(q.appendix).padStart(3,'0')}.html`?100:0;
  if(!q.words.length)return 0;
  const t=normalize(title),b=normalize(text),both=t+' '+b;
  if(q.exact){if(!includesWhole(t,q.normalized)&&!includesWhole(b,q.normalized))return 0;}
  else if(!q.words.every(w=>includesWhole(both,w)))return 0;
  return 1+(includesWhole(t,q.normalized)?16:0)+(includesWhole(b,q.normalized)?8:0)+q.words.filter(w=>includesWhole(t,w)).length*2+(t===q.normalized?10:0);
}
function findMatches(records,q){
  const unique=new Map();
  for(let i=0;i<records.length;i++){
    const {kind,row}=records[i];
    if(q.reference&&kind!=='verse')continue;
    if(q.chapter!==undefined&&kind!=='chapter')continue;
    if(q.appendix!==undefined&&kind!=='appendix')continue;
    const score=rank(row,q);if(!score)continue;
    const key=kind+'|'+row[1],old=unique.get(key);
    if(!old||score>old.score)unique.set(key,{kind,row,score,order:i});
  }
  return [...unique.values()].sort((a,b)=>b.score-a.score||a.order-b.order);
}
function snippet(text,q){
  if(text.length<=290)return text;
  const terms=q.exact?[q.normalized]:q.words||[];
  const lower=text.toLowerCase();
  let at=terms.map(t=>lower.indexOf(t)).filter(i=>i>=0).sort((a,b)=>a-b)[0]||0;
  let start=Math.max(0,at-85),end=Math.min(text.length,start+280);
  if(start>0){const next=text.indexOf(' ',start);if(next!==-1&&next<at)start=next+1;}
  if(end<text.length){const prev=text.lastIndexOf(' ',end);if(prev>start)end=prev;}
  return (start?'… ':'')+text.slice(start,end)+(end<text.length?' …':'');
}
function validRow(row){return Array.isArray(row)&&row.length===3&&row.every(v=>typeof v==='string')&&safePath.test(row[1])&&row[0].length>0&&row[2].length>0;}
const api={parseQuery,findMatches,snippet,validRow,groups};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
if(typeof document==='undefined')return;
const el=id=>document.getElementById(id), form=el('search-form'),input=el('search-query'),scope=el('search-scope'),status=el('search-status'),results=el('search-results'),more=el('search-more'),submit=el('search-submit');
let manifestPromise=null,cache=new Map(),current=[],shown=0,run=0;
const pageSize=30;
async function manifest(){
 if(!manifestPromise)manifestPromise=fetch('search-data/manifest.json').then(async r=>{
   if(!r.ok)throw Error('Search index could not be loaded.');
   const m=await r.json();
   if(m.schema!==1||!Array.isArray(m.shards)||!Array.isArray(m.chapters)||m.chapters.length!==114||m.counts?.numberedVerses!==6234||m.counts?.appendices!==38)throw Error('Search index metadata is incomplete.');
   return m;
 }).catch(e=>{manifestPromise=null;throw e;});
 return manifestPromise;
}
async function shard(meta){
 if(!cache.has(meta.file))cache.set(meta.file,(async()=>{
   if(!groups.all.includes(meta.kind)||!new RegExp('^'+meta.kind+'-\\d{2}\\.json$').test(meta.file)||!Number.isSafeInteger(meta.count))throw Error('Invalid search section.');
   const r=await fetch('search-data/'+meta.file);if(!r.ok)throw Error('A search section could not be loaded.');
   const raw=await r.text();
   if(root.crypto?.subtle){
     const bytes=await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
     const hash=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
     if(hash!==meta.sha256)throw Error('A search section did not match its index.');
   }
   const rows=JSON.parse(raw);
   if(!Array.isArray(rows)||rows.length!==meta.count||rows.some(row=>!validRow(row)))throw Error('Search section is incomplete.');
   return rows.map(row=>({kind:meta.kind,row}));
 })().catch(e=>{cache.delete(meta.file);throw e;}));
 return cache.get(meta.file);
}
function renderChunk(q){
 const portion=current.slice(shown,shown+pageSize);
 const frag=document.createDocumentFragment();
 for(const item of portion){
   const [title,url,text]=item.row;
   const li=document.createElement('li'), type=document.createElement('span'), h=document.createElement('h3'), a=document.createElement('a'), p=document.createElement('p');
   type.className='search-result-kind';type.textContent=kindLabel[item.kind];a.href=url;a.textContent=title;h.append(a);p.textContent=snippet(text,q);li.append(type,h,p);frag.append(li);
 }
 results.append(frag);shown+=portion.length;more.hidden=shown>=current.length;
 status.textContent=current.length?`${current.length} matching destination${current.length===1?'':'s'}. Showing ${shown}.`:'No matching destinations. Try another phrase or browse the AEV directly.';
}
let lastQuery=null;
async function search(){
 const q=parseQuery(input.value);
 if(!q.reference&&q.chapter===undefined&&q.appendix===undefined&&(!q.normalized||q.normalized.length<2)){status.textContent='Enter at least two letters or digits, or a verse reference.';return;}
 const id=++run;submit.disabled=true;status.textContent='Loading the searchable AEV text…';results.replaceChildren();more.hidden=true;current=[];shown=0;
 try{
   const m=await manifest();
   if(q.reference){
     const [s,v]=q.reference,chapter=m.chapters.find(c=>c[0]===s);
     if(!chapter||v<1||v>chapter[3]){if(id===run)status.textContent='This numbered verse reference is not present in the published AEV index. Check the chapter and verse numbers.';return;}
     scope.value='quran';
   }else if(q.chapter!==undefined){scope.value='quran';}
   else if(q.appendix!==undefined){scope.value='appendix';}
   const kinds=q.reference?['verse']:q.chapter!==undefined?['chapter']:q.appendix!==undefined?['appendix']:groups[scope.value]||groups.all;
   const metas=m.shards.filter(s=>kinds.includes(s.kind));if(!metas.length)throw Error('No search sections are available.');
   let completed=0;
   const records=(await Promise.all(metas.map(async s=>{const r=await shard(s);if(id===run)status.textContent=`Loading searchable text: ${++completed} of ${metas.length} sections.`;return r;}))).flat();
   if(id!==run)return;
   current=findMatches(records,q);lastQuery=q;renderChunk(q);
 }catch(e){if(id===run){status.textContent='Search could not be completed. Please try again, or browse the AEV directly below.';results.replaceChildren();more.hidden=true;}}
 finally{if(id===run)submit.disabled=false;}
}
form.addEventListener('submit',e=>{e.preventDefault();if(!submit.disabled)search();});
more.addEventListener('click',()=>{if(lastQuery)renderChunk(lastQuery);});
submit.disabled=false;
})(typeof window!=='undefined'?window:globalThis);
