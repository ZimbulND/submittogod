(function(root){
'use strict';
const core=typeof module!=='undefined'&&module.exports?require('./verification.js'):root.Code19Engine;
const {sum,chapterIndex,analyzeSura,basmalahLetters,footnoteRows,keyNumbers}=core;
const clean=x=>String(x||'').replace(/\s+/g,' ').trim();
const path=n=>'sura-'+String(n).padStart(3,'0')+'.html';
const insist=(condition,message)=>{if(!condition)throw Error(message);};
const opening=/^In the name of GOD, Most Gracious, Most Merciful\.?\*?$/i;
const initialPrefix=/^((?:(?:‘A|[A-Z])\.\s*)+)(?:\*|,|\s|$)/;
const markers=t=>(t.match(/\bGOD\b/g)||[]).length;
function inspect(doc,expected){
  const structure=analyzeSura(doc,expected);
  insist(structure.matches,'Verse sequence or Basmalah structure differs in Sura '+expected.sura);
  const verses=[],continuations=[];
  for(const row of doc.querySelectorAll('div.verse')){
    const text=clean(row.textContent);
    const m=/^(\d+)\.\s+(.*)$/.exec(text);
    if(m){verses.push({number:Number(m[1]),text:m[2]});continue;}
    if(!text||opening.test(text)||/^[♦\s]+$/.test(text))continue;
    insist(verses.length>0,'Unassigned continuation in Sura '+expected.sura);
    const last=verses[verses.length-1];
    last.text+=' '+text;
    continuations.push({verse:last.number,markerCount:markers(text)});
  }
  insist(verses.length===expected.verses,'Unexpected group count in Sura '+expected.sura);
  const groups=[];
  function initial(text){
    if(/^NuN,?\*/.test(text))return 'NuN';
    const m=initialPrefix.exec(text);
    return m?m[1].replace(/\s/g,''):null;
  }
  const first=initial(verses[0].text);
  if(first)groups.push(first);
  if(first==='H.M.'&&verses[1]){
    const second=initial(verses[1].text);
    if(second)groups.push(second);
  }
  const godHits=verses.map(v=>({verse:v.number,count:markers(v.text)})).filter(v=>v.count);
  return {...structure,groups,godHits,continuations};
}
function division(number){const s=String(number); insist(/^\d+$/.test(s),'Invalid decimal number');let remainder=0;for(const c of s)remainder=(10*remainder+Number(c))%19;return {digits:s.length,remainder,number:s};}
function calculate(rows,documentedKeyRows){
  insist(rows.length===114&&rows.every((r,i)=>r.sura===i+1&&r.matches),'Complete ordered structural scan required.');
  const results={}, detail={};
  function set(id,actual,details){results[id]={actual};if(details!==undefined)results[id].details=details;}
  const t=core.scanTotals(rows);
  const range=rows.filter(r=>r.sura>=9&&r.sura<=27);
  const initialed=rows.filter(r=>r.groups.length), sets=[...new Set(initialed.flatMap(r=>r.groups))].sort(), interval=rows.slice(1,68);
  const runs=interval.reduce((a,r)=>{const initialed=Boolean(r.groups.length),last=a[a.length-1];if(last&&last.initialed===initialed)last.suras.push(r.sura);else a.push({initialed,suras:[r.sura]});return a;},[]);
  const initialDetail={suras:initialed.map(r=>({sura:r.sura,groups:r.groups})),sets,runs};
  set('SF-01',{letters:basmalahLetters('بسم الله الرحمن الرحيم').total},{phrase:'بسم الله الرحمن الرحيم',words:basmalahLetters('بسم الله الرحمن الرحيم')});
  set('SF-02',{suras:rows.length});
  set('SF-03',{numbered:t.numberedVerses,openings:t.unnumberedBasmalahs,total:t.totalVerses,digitSum:sum([...String(t.totalVerses)].map(Number))});
  set('SF-04',{occurrences:t.basmalahs,sura9:rows[8].phraseCount,sura27:rows[26].phraseCount});
  set('SF-05',{suras:range.length},{suras:range.map(r=>r.sura)});
  set('SF-06',{sum:sum(range.map(r=>r.sura))},{suras:range.map(r=>r.sura)});
  set('SF-10',{verses:rows[95].actualVerses});set('SF-11',{position:rows.length-rows[95].sura+1});
  set('SF-15',{sets:sets.length,suras:initialed.length,documentedArabicLetters:14,sum:sets.length+initialed.length+14},initialDetail);
  const initialSum=sum(initialed.map(r=>r.sura));
  set('SF-16',{suraSum:initialSum,sets:sets.length,sum:initialSum+sets.length},initialDetail);
  set('SF-17',{suras:interval.filter(r=>!r.groups.length).length},{suras:interval.filter(r=>!r.groups.length).map(r=>r.sura)});
  set('SF-18',{runs:runs.length},runs);
  const nums=[1,2,3,4,5,6,7,8,9,10,11,12,19,20,30,40,50,60,70,80,99,100,200,300,1000,2000,3000,5000,50000,100000];
  set('SF-19',{count:new Set(nums).size,sum:sum(nums)},nums);
  const hits=rows.flatMap(r=>r.godHits.map(h=>({sura:r.sura,...h})));
  set('GOD-01',{occurrences:sum(hits.map(h=>h.count))},{hits,continuations:rows.flatMap(r=>r.continuations.map(c=>({sura:r.sura,...c})))});
  set('GOD-02',{sum:sum(hits.map(h=>h.verse))},{matchingVerses:hits.length});
  set('Q-01',{sura42:42+rows[41].actualVerses,sura50:50+rows[49].actualVerses});
  set('T25',{suraSum:t.sumSuraNumbers,numbered:t.numberedVerses,verseSum:t.sumVerseNumbers,total:t.grandTotal});
  const fields=rows.map(r=>({s:String(r.sura),n:String(r.actualVerses),v:r.verseNumbers.join(''),a:String(r.sumVerseNumbers),plus:String(r.sura+r.actualVerses)}));
  const combine=(f,rs=fields)=>rs.map(f).join('');
  const columnSum=(parts,left)=>{const width=Math.max(...parts.map(p=>p.length));return String(parts.reduce((a,p)=>a+BigInt(left?p.padEnd(width,'0'):p),0n));};
  function big(id,number,includeNumber=false){const d=division(number);const {digits,remainder}=d;set(id,includeNumber?{number:d.number,remainder}:{digits,remainder},d);}
  big('T27',columnSum(fields.map(r=>r.s+r.n+r.v+r.a),false));
  big('T28',columnSum(fields.map(r=>r.n+r.a),true),true);
  big('T29',columnSum(fields.map(r=>r.v+r.a),true));
  const N=String(t.numberedVerses), S=String(t.suras), A=String(t.sumVerseNumbers);
  [combine(r=>r.n+r.v),combine(r=>r.v+r.n)+N,combine(r=>r.v+r.s+r.n)+N,combine(r=>r.n+r.v+r.s)+N,
   combine(r=>r.v+r.a),combine(r=>r.a+r.v),combine(r=>r.v+r.a,[...fields].reverse()),A+N+S+combine(r=>r.s+r.n),
   A+N+S+combine(r=>r.n+r.s),combine(r=>r.a)+A,S+N+combine(r=>r.s+r.a),S+N+A+combine(r=>r.s+r.v),
   N+combine(r=>r.n)+N,N+S+combine(r=>r.v)+N+S,combine(r=>r.v+r.plus)].forEach((number,i)=>big('NC-'+String(i+1).padStart(2,'0'),number));
  const key=keyNumbers(documentedKeyRows);
  const keys=[key.verseDigits,key.letterDigits,key.combined,key.reverse].map(division);
  set('KEY',{count:keys.length,remainder:Math.max(...keys.map(k=>k.remainder)),combinedDigits:key.combinedDigits},{rows:documentedKeyRows,integers:keys});
  return {results,totals:t,chapters:rows.map(({godHits, ...r})=>r)};
}
function evaluate(catalog,calculated){
  return catalog.findings.map(f=>{
    if(!f.values)return {...f,status:'pending'};
    const r=calculated.results[f.id];insist(r,'No implementation for '+f.id);
    return {...f,...r,status:Object.entries(f.values).every(([k,v])=>r.actual[k]===v)?'match':'mismatch'};
  });
}
const api={inspect,division,calculate,evaluate};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
if(typeof document==='undefined')return;
const el=id=>document.getElementById(id), make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const labels={structure:'AEV structure',marker:'AEV English marker',displayed:'Displayed Arabic phrase',partial:'Partial / documented input',documented:'Documented-input arithmetic',arabic:'Arabic corpus needed',review:'Method review needed'};
let catalog, records, controller, fullResult;
const sourceLink=(source,label)=>{const a=make('a',label||source.replace('.html',''));a.href=source;return a;};
function pretty(obj){return Object.entries(obj||{}).map(([k,v])=>k.replace(/([a-z])([A-Z])/g,'$1 $2')+': '+(typeof v==='number'?v.toLocaleString('en-US'):v)).join(' · ');}
function render(){
  const keyword=el('register-search').value.toLowerCase().trim(),filter=el('register-filter').value;
  const shown=records.filter(f=>(filter==='all'||filter===f.basis||filter===f.status)&&[f.id,f.title,f.expected,f.section,f.method].join(' ').toLowerCase().includes(keyword));
  const body=el('register-findings');body.replaceChildren();
  for(const f of shown){
    const card=make('article',undefined,'register-card');
    const top=make('div',undefined,'register-top');top.append(make('span',f.id+' · '+labels[f.basis],'register-label'));
    const state=f.status==='match'?'Matches':f.status==='mismatch'?'Does not match':f.values?'Ready to check':'Pending';
    top.append(make('span',state,'register-state '+(f.status||'pending')));card.append(top,make('h3',f.title),make('p',f.expected,'register-expected'),make('p',f.method));
    const links=make('p',undefined,'register-links');links.append(sourceLink(f.source,(f.source=== 'appendix-001.html'?'Appendix 1':'Sura 1')+' — '+f.section));
    for(const s of f.links)links.append(sourceLink(s,s.replace('.html','').replace('sura-','Sura ')));
    card.append(links);
    if(f.actual){card.append(make('p','Observed: '+pretty(f.actual),'register-observed'));if(f.details){const d=make('details');d.append(make('summary','Calculation evidence (also in download)'));const pre=make('pre',JSON.stringify(f.details,null,2));d.append(pre);card.append(d);}}
    body.append(card);
  }
  el('finding-count').textContent=shown.length+' of '+records.length+' findings shown';
  if(!shown.length)body.append(make('p','No findings match your filter.'));
}
function renderQueue(){
  const term=el('queue-search').value.toLowerCase().trim(),kind=el('queue-filter').value;
  const matches=catalog.queue.filter(q=>(kind==='all'||q.kind===kind)&&[q.id,q.title,q.source,q.locator].join(' ').toLowerCase().includes(term));
  const list=el('queue-results');list.replaceChildren();
  for(const q of matches){const li=make('li');li.append(sourceLink(q.source,q.title),make('span',q.source.replace('.html','')+' · '+q.locator+' · '+q.kind));list.append(li);}
  el('queue-count').textContent=matches.length+' of '+catalog.queue.length+' source-review entries shown';
}
async function getDoc(url,signal){
  const r=await fetch(url,{signal,cache:'no-cache'});insist(r.ok,'Unable to load '+url+' ('+r.status+')');
  const doc=new DOMParser().parseFromString(await r.text(),'text/html');return doc;
}
el('run-register').addEventListener('click',async()=>{
  if(controller)return;
  controller=new AbortController();const signal=controller.signal;const start=el('run-register'),cancel=el('cancel-register');
  start.disabled=true;cancel.hidden=false;fullResult=null;records=catalog.findings.map(f=>({...f,status:'pending'}));render();
  let completed=0;const timer=setTimeout(()=>controller?.abort(),120000);
  try{
    el('register-status').textContent='Loading the chapter index…';
    const index=chapterIndex(await getDoc('quran-chapters.html',signal));
    const data=new Array(index.length);let next=0,keyRows;
    await Promise.all(Array.from({length:6},async()=>{while(next<index.length&&!signal.aborted){
      const i=next++,expected=index[i],doc=await getDoc(path(expected.sura),signal);
      data[i]=inspect(doc,expected);if(expected.sura===1)keyRows=footnoteRows(doc);
      completed++;el('register-status').textContent='Reading published AEV pages: '+completed+' of 114.';
    }}));
    insist(!signal.aborted,'Scan cancelled.');const calculated=calculate(data,keyRows);
    records=evaluate(catalog,calculated);fullResult={checkedAt:new Date().toISOString(),...calculated};
    const match=records.filter(f=>f.status==='match').length, mismatch=records.filter(f=>f.status==='mismatch').length;
    el('register-status').textContent=match+' matched; '+mismatch+' differed; '+(records.length-match-mismatch)+' pending. Review the scope labels for each result.';render();
  }catch(e){if(!signal.aborted)controller.abort();el('register-status').textContent='Scan not completed ('+completed+'/114). '+(e.name==='AbortError'?'Cancelled or timed out.':e.message)+' No full-scan results retained.';}
  finally{clearTimeout(timer);controller=null;cancel.hidden=true;start.disabled=false;}
});
el('cancel-register').addEventListener('click',()=>controller?.abort());
el('register-search').addEventListener('input',render);el('register-filter').addEventListener('change',render);
el('queue-search').addEventListener('input',renderQueue);el('queue-filter').addEventListener('change',renderQueue);
el('download-register').addEventListener('click',()=>{
  const payload={...catalog,findings:records,generatedAt:new Date().toISOString(),liveSourceOrigin:location.origin,calculation:fullResult||null};
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)+'\n'],{type:'application/json'})),a=make('a');a.href=url;a.download='code-19-verification-register.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
fetch('verification-register-data.json',{cache:'no-cache'}).then(r=>{insist(r.ok,'Register data could not be loaded');return r.json();}).then(data=>{
  catalog=data;records=catalog.findings.map(f=>({...f,status:'pending'}));render();renderQueue();el('run-register').disabled=false;el('download-register').disabled=false;
  el('register-status').textContent='Ready. '+records.filter(f=>f.values).length+' calculations are available; the remaining detailed entries require further source work.';
}).catch(e=>{el('register-status').textContent=e.message;});
})(typeof window!=='undefined'?window:globalThis);
