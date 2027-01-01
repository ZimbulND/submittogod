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
  return {...structure,groups,godHits,continuations,nineteenAt30:expected.sura===74&&verses.some(v=>v.number===30&&/^Over it is nineteen\.?\*?$/.test(v.text))};
}
function division(number){const s=String(number); insist(/^\d+$/.test(s),'Invalid decimal number');let remainder=0;for(const c of s)remainder=(10*remainder+Number(c))%19;return {digits:s.length,remainder,number:s};}
function evidenceTables(doc,numbers){
  const figures=Array.from(doc.querySelectorAll('figure'));
  return Object.fromEntries(numbers.map(number=>{
    const selected=figures.filter(f=>clean(f.querySelector('figcaption')?.textContent).startsWith('Table '+number+':'));
    insist(selected.length===1,'Missing or ambiguous published table '+number);
    const rows=Array.from(selected[0].querySelectorAll('tbody tr')).filter(r=>!r.classList.contains('totals')).map(r=>Array.from(r.querySelectorAll('td'),c=>clean(c.textContent)));
    insist(rows.length>0,'No published rows for Table '+number);
    return [number,rows];
  }));
}
function calculate(rows,documentedKeyRows,a1,a29){
  insist(rows.length===114&&rows.every((r,i)=>r.sura===i+1&&r.matches),'Complete ordered structural scan required.');
  const results={}, detail={};
  function set(id,actual,details){results[id]={actual};if(details!==undefined)results[id].details=details;}
  const t=core.scanTotals(rows);
  const numsIn=text=>[...String(text).matchAll(/\d+/g)].map(m=>Number(m[0]));
  const integer=text=>{insist(/^\d+$/.test(text),'Invalid documented table integer: '+text);return Number(text);};
  function table(tables,n,columns,count){
    const data=tables?.[n];insist(Array.isArray(data)&&data.length===count&&data.every(r=>r.length===columns),'Unexpected published Table '+n+' dimensions.');return data;
  }
  const digitSum=n=>sum([...String(n)].map(Number));
  const equalRows=(actual,expected)=>actual.length===expected.length&&actual.every((a,i)=>a.length===expected[i].length&&a.every((v,j)=>v===expected[i][j]));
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
  // The following calculations reproduce only the existing documented AEV tables and observations.
  const uninitialed=rows.filter(r=>!r.groups.length);
  function partition(id,parts){
    const observed=parts.map(r=>({sura:r.sura,numbered:r.actualVerses,verseSum:r.sumVerseNumbers,total:r.sura+r.actualVerses+r.sumVerseNumbers}));
    const suraSum=sum(observed.map(r=>r.sura)),numbered=sum(observed.map(r=>r.numbered)),verseSum=sum(observed.map(r=>r.verseSum));
    set(id,{suras:parts.length,suraSum,numbered,verseSum,total:suraSum+numbered+verseSum},{rows:observed});
  }
  partition('T16',initialed);partition('T26',uninitialed);
  const successive=rows.map((r,i)=>({sura:r.sura,initialed:Boolean(r.groups.length),value:sum(rows.slice(0,i+1).map(x=>x.sura))}));
  set('T17',{initialed:sum(successive.filter(v=>v.initialed).map(v=>v.value)),uninitialed:sum(successive.filter(v=>!v.initialed).map(v=>v.value))},successive);
  const within=(s,v)=>s>=2&&(s<68||s===68&&v<=1);
  const inHits=hits.filter(h=>within(h.sura,h.verse)),outHits=hits.filter(h=>!within(h.sura,h.verse));
  set('I-01',{verses:sum(rows.map(r=>r.verseNumbers.filter(v=>within(r.sura,v)).length))});
  set('GOD-03',{inside:sum(inHits.map(h=>h.count)),outside:sum(outHits.map(h=>h.count))},{boundary:'2:1–68:1 inclusive'});
  const outsideSuras=[...new Set(outHits.map(h=>h.sura))], outSuraSum=sum(outsideSuras),outVerseSum=sum(outHits.map(h=>h.verse));
  set('T18',{suraSum:outSuraSum,verseSum:outVerseSum,total:outSuraSum+outVerseSum,occurrences:sum(outHits.map(h=>h.count))},{hits:outHits,suras:outsideSuras});
  const markerSpans=rows.filter(r=>r.godHits.length).map(r=>({sura:r.sura,first:r.godHits[0].verse,last:r.godHits.at(-1).verse,span:r.godHits.at(-1).verse-r.godHits[0].verse+1}));
  const markerSuraSum=sum(markerSpans.map(r=>r.sura)),inclusiveSpan=sum(markerSpans.map(r=>r.span));
  set('T19',{suras:markerSpans.length,suraSum:markerSuraSum,inclusiveSpan,total:markerSuraSum+inclusiveSpan},markerSpans);
  const initialRows=initialed.map(r=>({sura:r.sura,numbered:r.actualVerses,initialedVerses:r.groups.length,initials:sum(r.groups.map(g=>g==='NuN'?2:(g.match(/\./g)||[]).length))}));
  const initialVerseCount=sum(initialRows.map(r=>r.initialedVerses)),initialCount=sum(initialRows.map(r=>r.initials));
  set('T12',{suraSum:initialSum,initials:initialCount,initialedVerses:initialVerseCount,total:initialSum+initialCount+initialVerseCount},initialRows);
  const initialProductSum=sum(initialRows.map(r=>r.sura*r.initials));
  set('T13',{productSum:initialProductSum,initialedVerses:initialVerseCount,total:initialProductSum+initialVerseCount},initialRows);
  const t8=table(a1,8,3,14), gematricalSum8=sum(t8.map(r=>integer(r[1]))), firstSuraSum8=sum(t8.map(r=>integer(r[2])));
  set('T08',{letters:t8.length,gematricalSum:gematricalSum8,firstSuraSum:firstSuraSum8,sum:gematricalSum8+firstSuraSum8,plusSuras:gematricalSum8+initialed.length},t8);
  const t9=table(a1,9,4,14).map(r=>({letter:r[0],count:integer(r[1]),suras:numsIn(r[2]),publishedTotal:integer(r[3])}));
  const cnt9=sum(t9.map(r=>r.count)),suraSum9=sum(t9.map(r=>sum(r.suras)));
  set('T09',{initials:cnt9,suraSum:suraSum9,total:cnt9+suraSum9,matchingRows:t9.filter(r=>r.count+sum(r.suras)===r.publishedTotal).length},t9);
  const t11=table(a1,11,4,14).map(r=>{
    const triples=[...r[1].matchAll(/(\d+):(\d+)\s*\((\d+)\)/g)].map(m=>m.slice(1).map(Number));
    insist(triples.length>0&&r[1].replace(/(\d+):(\d+)\s*\((\d+)\)/g,'').replace(/[\s,]/g,'')==='','Unexpected Table 11 frequency sequence.');
    return {letter:r[0],triples,first:integer(r[2]),last:integer(r[3])};
  });
  const parameterSum=sum(t11.flatMap(r=>r.triples.map(v=>sum(v)))),firstSuraSum=sum(t11.map(r=>r.first)),lastSuraSum=sum(t11.map(r=>r.last)),total11=parameterSum+firstSuraSum+lastSuraSum;
  const quotient11=Math.floor(total11/19),remainder11=total11%19;
  set('T11',{parameterSum,firstSuraSum,lastSuraSum,total:total11,quotient:quotient11,remainder:remainder11},t11);
  set('T11-PROSE',{quotient:quotient11},{computedTotal:total11,tableNoteQuotient:2328,websiteProseQuotient:2348,remainder:remainder11,disposition:'Same readings confirmed in supplied AEV PDF, printed pp. 385–386 (PDF pp. 408–409). Table total matches. Canonical source not altered.'});
  const t14=table(a1,14,5,29).map(r=>({sura:integer(r[0]),numbered:integer(r[1]),initialedVerses:integer(r[2]),gematrical:sum(numsIn(r[3])),publishedTotal:integer(r[4])}));
  const observed14=initialRows.map(r=>{const p=t14.find(x=>x.sura===r.sura);insist(p,'Table 14 missing Sura '+r.sura);return {...r,gematrical:p.gematrical,total:r.sura+r.numbered+r.initialedVerses+p.gematrical,published:p};});
  const gematricalSum=sum(observed14.map(r=>r.gematrical)),numbered14=sum(observed14.map(r=>r.numbered));
  const matching14=observed14.filter(r=>r.numbered===r.published.numbered&&r.initialedVerses===r.published.initialedVerses&&r.total===r.published.publishedTotal).length;
  set('T14',{suraSum:initialSum,numbered:numbered14,initialedVerses:initialVerseCount,gematricalSum,total:sum(observed14.map(r=>r.total)),matchingRows:matching14},observed14);
  const productSum15=sum(observed14.map(r=>r.sura*r.numbered));
  set('T15',{productSum:productSum15,initialedVerses:initialVerseCount,gematricalSum,total:productSum15+initialVerseCount+gematricalSum},observed14.map(r=>({...r,productTotal:r.sura*r.numbered+r.initialedVerses+r.gematrical})));
  // Appendix 29: the explicit interval ends at 27:29, before the extra Basmalah.
  const beforeExtra=range.map(r=>({sura:r.sura,verseNumbers:r.verseNumbers.filter(v=>r.sura<27||v<30),matching:r.godHits.filter(h=>r.sura<27||h.verse<30)}));
  const b29=beforeExtra.map(r=>({sura:r.sura,numbered:r.verseNumbers.length,verseSum:sum(r.verseNumbers),markerVerses:r.matching.length,digitsTen:r.verseNumbers.filter(v=>digitSum(v)===10).length}));
  const bNumbered=sum(b29.map(r=>r.numbered)),bVerseSum=sum(b29.map(r=>r.verseSum)),bDigitsTen=sum(b29.map(r=>r.digitsTen));
  const odds=b29.filter(r=>r.sura%2===1&&r.numbered%2===1),bSuraDigitSum=sum(odds.map(r=>digitSum(r.sura))),bVerseDigitSum=sum(odds.map(r=>digitSum(r.numbered)));
  const rowMatchCount=(actual,expected)=>actual.filter((r,i)=>expected[i]&&equalRows([r],[expected[i]])).length;
  const expected1=table(a29,1,2,19).map(r=>r.map(integer)),expected2=table(a29,2,3,19).map(r=>r.map(integer)),expected3=table(a29,3,3,19).map(r=>r.map(integer)),expected4=table(a29,4,4,7).map(r=>r.map(integer));
  set('B29-04',{sura:27,verse:rows[26].embeddedAt30===1?30:0,sum:27+(rows[26].embeddedAt30===1?30:0)});
  set('B29-05',{extraBasmalahAt30:rows[26].embeddedAt30===1,nineteenAt30:rows[73].nineteenAt30});
  set('B29-07',{matchingVerses:sum(b29.map(r=>r.markerVerses)),matchingRows:rowMatchCount(b29.map(r=>[r.sura,r.markerVerses]),expected1)},b29);
  set('B29-08',{numbered:bNumbered,verseSum:bVerseSum,total:bNumbered+bVerseSum,matchingRows:rowMatchCount(b29.map(r=>[r.sura,r.numbered,r.verseSum]),expected2)},b29);
  set('B29-09',{numbered:bNumbered,matchingVerses:bDigitsTen,total:bNumbered+bDigitsTen,matchingRows:rowMatchCount(b29.map(r=>[r.sura,r.numbered,r.digitsTen]),expected3)},beforeExtra.map(r=>({sura:r.sura,verseLabels:r.verseNumbers.filter(v=>digitSum(v)===10)})));
  set('B29-10',{suras:odds.length,suraDigitSum:bSuraDigitSum,verseDigitSum:bVerseDigitSum,total:bSuraDigitSum+bVerseDigitSum,matchingRows:rowMatchCount(odds.map(r=>[r.sura,digitSum(r.sura),r.numbered,digitSum(r.numbered)]),expected4)},odds);
  big('B29-11',odds.map(r=>String(r.sura)+r.numbered).join(''));
  big('B29-12',beforeExtra.map(r=>String(r.sura)+r.verseNumbers.map(v=>String(v%10)).join('')).join(''));
  // Appendix 2: Table 2 ends at 2:185; Table 7 ends at 36:2; Table 8 includes 2:186 and 36:3.
  // The published table boundaries, not a choice of endpoint to force divisibility, define the ranges.
  function span(s1,v1,s2,v2){
    return rows.filter(r=>r.sura>=s1&&r.sura<=s2).map(r=>{
      const verseNumbers=r.verseNumbers.filter(v=>(r.sura>s1||v>=v1)&&(r.sura<s2||v<=v2));
      return {sura:r.sura,numbered:verseNumbers.length,verseSum:sum(verseNumbers)};
    });
  }
  const spanTotals=rs=>({suras:rs.length,suraSum:sum(rs.map(r=>r.sura)),numbered:sum(rs.map(r=>r.numbered)),verseSum:sum(rs.map(r=>r.verseSum))});
  const a2first=span(1,1,2,185), a2firstTotals=spanTotals(a2first);
  set('A02-07',{total:505+725+a2firstTotals.suraSum+a2firstTotals.numbered},{rows:a2first,documentedGematricalValues:[505,725]});
  set('A02-08',{verseSum:a2firstTotals.verseSum},a2first);
  const a2to81=span(1,1,3,81),a2to81Totals=spanTotals(a2to81);
  set('A02-18',{total:a2to81Totals.suraSum+a2to81Totals.numbered},a2to81);
  set('A02-23',{total:36+rows[35].actualVerses+505+725},{sura:36,numbered:rows[35].actualVerses,documentedGematricalValues:[505,725]});
  const a2to36=span(1,1,36,2),a2to36Totals=spanTotals(a2to36);
  set('A02-26',{numbered:a2to36Totals.numbered},a2to36);
  set('A02-27',{verseSum:a2to36Totals.verseSum},a2to36);
  const a2from186=span(2,186,36,3),a2from186Totals=spanTotals(a2from186);
  set('A02-29',{total:a2from186Totals.verseSum+a2from186Totals.suras+a2from186Totals.suraSum},a2from186);
  set('A02-30',{suras:a2from186Totals.suras,suraSum:a2from186Totals.suraSum},a2from186);
  const a2to5=span(1,1,5,19),a2to5Totals=spanTotals(a2to5);
  set('A02-33',{total:a2to5Totals.suraSum+a2to5Totals.numbered},a2to5);
  const a2to44=span(1,1,44,13),a2to44Totals=spanTotals(a2to44);
  set('A02-36',{total:a2to44Totals.suraSum+a2to44Totals.numbered},a2to44);
  const a2to72=span(1,1,72,27);
  set('A02-39',{numbered:spanTotals(a2to72).numbered},a2to72);

  // Appendix 24: reproduce the stated criteria on the AEV edition only.
  const a24hits=hits.filter(h=>h.sura<=9);
  set('A24-03',{occurrences:sum(a24hits.map(h=>h.count))},{hits:a24hits});
  function a24selected(id,rs,kind='counts'){
    const parts=rs.map(r=>({sura:r.sura,numbered:r.actualVerses,verseSum:r.sumVerseNumbers}));
    const v=spanTotals(parts);
    if(kind==='labels')set(id,{suras:v.suras,verseSum:v.verseSum},parts);
    else if(kind==='numbered')set(id,{suras:v.suras,numbered:v.numbered},parts);
    else set(id,{suras:v.suras,total:v.suraSum+v.numbered},parts);
  }
  a24selected('A24-15',uninitialed.filter(r=>r.sura<=9));
  const a24range=span(9,1,74,30),a24rangeTotals=spanTotals(a24range);
  set('A24-18',{total:a24rangeTotals.suraSum+a24rangeTotals.numbered+a24rangeTotals.verseSum},a24range);
  function a24digits(id,rs,product=false){
    const parts=rs.map(r=>({sura:r.sura,numbered:r.actualVerses,suraDigits:digitSum(r.sura),verseDigits:digitSum(r.actualVerses)}));
    const suraDigitSum=sum(parts.map(r=>r.suraDigits)),verseDigitSum=sum(parts.map(r=>r.verseDigits));
    if(product)set(id,{total:sum(parts.map(r=>r.suraDigits*r.verseDigits))},parts);
    else set(id,{suraDigitSum,verseDigitSum,total:suraDigitSum+verseDigitSum},parts);
  }
  a24digits('A24-25',rows);
  a24digits('A24-26',rows,true);
  a24digits('A24-27',rows.filter(r=>r.sura%2===1));
  a24selected('A24-28',rows.filter(r=>r.actualVerses<=127));
  a24selected('A24-29',rows.filter(r=>r.sura%2===1&&r.actualVerses%2===1));
  const both12=r=>String(r.actualVerses).includes('1')&&String(r.actualVerses).includes('2');
  a24selected('A24-33',rows.filter(both12));
  a24selected('A24-34',rows.filter(r=>r.sura<10&&both12(r)),'numbered');
  a24selected('A24-35',rows.filter(r=>String(r.actualVerses).startsWith('1')),'labels');
  a24selected('A24-36',rows.filter(r=>digitSum(r.sura)+digitSum(r.actualVerses)===19));
  a24selected('A24-37',rows.filter(r=>digitSum(r.sura)===9&&digitSum(r.actualVerses)===10),'numbered');
  a24selected('A24-40',rows.filter(r=>r.sura%2===1&&r.actualVerses%10===9));
  a24selected('A24-41',rows.filter(r=>r.actualVerses%10===7));
  // Additional Appendix 2 checks. The occurrence lists and letter values are transcribed from
  // the identified source tables, not a new Arabic corpus search.
  const rashada=[[2,[186,256]],[4,[6]],[7,[146]],[11,[78,87,97]],[18,[10,17,24,66]],[21,[51]],[40,[29,38]],[49,[7]],[72,[2,10,14,21]]];
  const khalifa=[[2,[30]],[38,[26]]];
  const documentedRefs=[...rashada,...khalifa];
  insist(documentedRefs.every(([s,vs])=>vs.every(v=>rows[s-1].verseNumbers.includes(v))),'Documented reference not found.');
  const rashadaSuraSum=sum(rashada.map(r=>r[0])),rashadaVerseSum=sum(rashada.flatMap(r=>r[1]));
  const khalifaSuraSum=sum(khalifa.filter(r=>!rashada.some(x=>x[0]===r[0])).map(r=>r[0])),khalifaVerseSum=sum(khalifa.flatMap(r=>r[1]));
  set('A02-04',{total:40+29+38+38+26},{references:[[40,29],[40,38],[38,26]]});
  set('A02-05',{total:rashadaSuraSum+rashadaVerseSum+khalifaSuraSum+khalifaVerseSum},{rashada,khalifa,repeatSura2CountedOnce:true});
  set('A02-06',{rashad:rashadaSuraSum+rashadaVerseSum,khalifa:khalifaSuraSum+khalifaVerseSum},{rashada,khalifa,repeatSura2CountedOnce:true});
  set('A02-09',{total:initialSum+505+725},{suras:initialed.map(r=>r.sura),documentedValues:[505,725]});
  const rootRows=rashada.map(([s])=>rows[s-1]);
  set('A02-10',{suraSum:rashadaSuraSum,numbered:sum(rootRows.map(r=>r.actualVerses)),total:rashadaSuraSum+sum(rootRows.map(r=>r.actualVerses))},rootRows.map(r=>[r.sura,r.actualVerses]));
  const range2long=rows.slice(1,72).map(r=>({sura:r.sura,labels:r.verseNumbers.filter(v=>(r.sura!==2||v>=187)&&(r.sura!==72||v<=21))}));
  big('A02-11',range2long.map(r=>String(r.sura)+r.labels.length+r.labels.join('')).join(''));
  const a2t4=span(2,187,38,26),a2t4tot=spanTotals(a2t4);
  set('A02-12',{suraSum:a2t4tot.suraSum,numbered:a2t4tot.numbered,total:a2t4tot.suraSum+a2t4tot.numbered},a2t4);
  big('A02-13','505725'+rashada.filter(r=>r[0]<38).map(r=>String(r[0])+r[1].join('')).join('')+'3826');
  const nameValues=[[1,2,200,5,10,40],[1,60,40,70,10,30],[1,60,8,100],[40,8,40,4],[200,300,1,4]];
  const nameTotals=nameValues.map(sum);
  set('A02-14',{total:nameTotals[0]+nameTotals[3]+nameTotals[4]},nameValues);
  set('A02-15',{total:sum(nameTotals)},{nameValues,nameTotals});
  set('A02-16',{total:505+725+81},{documentedValues:[505,725],reference:'3:81'});
  set('A02-21',{position:initialed.findIndex(r=>r.sura===36)+1},{suras:initialed.map(r=>r.sura)});
  set('A02-22',{total:36+3+612+505+725},{documentedValues:[612,505,725],reference:'36:3'});
  const a2to35=span(3,81,35,rows[34].actualVerses),a2to36part=span(3,81,36,3);
  set('A02-24',{numbered:spanTotals(a2to35).numbered,total:spanTotals(a2to35).numbered+1230},a2to35);
  set('A02-25',{numbered:spanTotals(a2to36part).numbered,total:spanTotals(a2to36part).numbered+505},a2to36part);
  set('A02-28',{suraSum:a2to36Totals.suraSum,total:a2to36Totals.suraSum+505+725+612},{documentedValues:[505,725,612]});
  set('A02-32',{total:1230+5+19},{documentedValues:[1230],reference:'5:19'});
  set('A02-34',{total:505+725+98+2},{documentedValues:[505,725],reference:'98:2'});
  set('A02-37',{total:44+13},{reference:'44:13'});
  set('A02-39B',{total:1230+72+sum(rashada.find(r=>r[0]===72)[1])},{documentedNameValue:1230,documentedVerseLabels:rashada.find(r=>r[0]===72)[1]});
  const a2phrase=[1,30,1,40,50,1,200,400,800,10,40,50,200,60,6,30];
  set('A02-40',{total:sum(a2phrase)},a2phrase);

  // Additional Appendix 24 structural, marker, and documented-input checks.
  const a24unmarked=uninitialed.filter(r=>r.godHits.length);
  set('A24-05',{suras:a24unmarked.length,matchingVerses:sum(a24unmarked.map(r=>r.godHits.length))},a24unmarked.map(r=>({sura:r.sura,matchingVerses:r.godHits.length})));
  const a24toEnd=uninitialed.filter(r=>r.sura>=9).map(r=>({sura:r.sura,numbered:r.actualVerses,verseSum:r.sumVerseNumbers})),a24endTotals=spanTotals(a24toEnd);
  set('A24-16',{total:a24endTotals.suraSum+a24endTotals.numbered+a24endTotals.verseSum},a24toEnd);
  set('A24-19',{total:sum(b29.map(r=>r.sura+r.numbered+r.digitsTen))},b29);
  const a24ends9=rows.filter(r=>r.actualVerses%10===9).map(r=>({sura:r.sura,numbered:r.actualVerses,verseSum:r.sumVerseNumbers})),a24ends9Totals=spanTotals(a24ends9);
  set('A24-20',{suraSum:a24ends9Totals.suraSum,numbered:a24ends9Totals.numbered,verseSum:a24ends9Totals.verseSum,total:a24ends9Totals.suraSum+a24ends9Totals.numbered+a24ends9Totals.verseSum},a24ends9);
  function countDigit(rs,d){return sum(rs.flatMap(r=>r.verseNumbers.map(v=>[...String(v)].filter(x=>x===d).length)));}
  const a24digitTotals=Object.fromEntries(['1','2','8','9'].map(d=>[d,countDigit(rows,d)]));
  set('A24-21',{ones:a24digitTotals['1']},a24digitTotals);
  set('A24-22',{ones:countDigit(uninitialed,'1')});
  set('A24-23',{twos:a24digitTotals['2'],eights:a24digitTotals['8'],nines:a24digitTotals['9'],otherDigits:a24digitTotals['2']+a24digitTotals['8']+a24digitTotals['9'],total:sum(Object.values(a24digitTotals))},a24digitTotals);
  const prime=n=>n>=2&&Array.from({length:Math.max(0,Math.floor(Math.sqrt(n))-1)},(_,i)=>i+2).every(d=>n%d!==0);
  const a24prime=rows.filter(r=>prime(r.actualVerses));
  a24digits('A24-30',a24prime);
  const listedPrime=[1,9,13,33,43,45,57,63,81,87,93,97,101,103,105,107,111,113];
  a24digits('A24-30-LIST',listedPrime.map(n=>rows[n-1]));
  const threeDigit=rows.filter(r=>r.actualVerses>=100&&r.actualVerses<=999);
  a24selected('A24-31',threeDigit.filter(r=>r.actualVerses%3===0));
  a24selected('A24-32',rows.filter(r=>r.actualVerses>=129),'numbered');
  const lastTwo=rows.map(r=>({sura:r.sura,labels:r.verseNumbers.slice(-2)}));
  set('A24-42',{sevens:sum(lastTwo.flatMap(r=>r.labels.map(v=>[...String(v)].filter(d=>d==='7').length)))},lastTwo);
  set('A24-46',{total:sum(lastTwo.flatMap(r=>r.labels.map(digitSum)))},lastTwo);
  const threeOdd=threeDigit.filter(r=>r.actualVerses%2===1),threeOddBoth=threeOdd.filter(r=>r.sura%2===1);
  set('A24-47',{suras:threeDigit.length,total:sum(threeDigit.map(r=>r.actualVerses%10))},threeDigit.map(r=>[r.sura,r.actualVerses]));
  set('A24-48',{suras:threeOdd.length,total:sum(threeOdd.map(r=>r.actualVerses%10))},threeOdd.map(r=>[r.sura,r.actualVerses]));
  a24selected('A24-49',threeOddBoth,'numbered');
  set('A24-50',{total:sum(threeOddBoth.map(r=>digitSum(r.actualVerses)))},threeOddBoth.map(r=>[r.sura,r.actualVerses]));
  set('A24-51',{total:sum(threeOddBoth.map(r=>digitSum(r.sura)))},threeOddBoth.map(r=>[r.sura,r.actualVerses]));
  a24digits('A24-52',threeOddBoth.filter(r=>r.actualVerses%3===0));
  a24digits('A24-53',rows.filter(r=>r.sura%2===1&&r.sura%9===0&&r.actualVerses%10===7&&prime(r.actualVerses)));
  a24selected('A24-56',rows.filter(r=>r.sura%2===1&&r.sura%3===0&&r.actualVerses%3===0&&r.actualVerses%10===9));
  const phraseRefs=[[9,31],[11,14],[13,30],[20,8],[20,98],[23,116],[27,26]];
  set('A24-61',{total:sum(phraseRefs.map(r=>r[1]))},{documentedReferences:phraseRefs});
  big('A24-63','9'+rows[8].actualVerses+rows[8].verseNumbers.join(''));
  big('A24-64',rows.map(r=>String(r.actualVerses)+r.verseNumbers.filter(v=>v%2===1).map(v=>v%10).join('')).join(''));
  big('A24-65',uninitialed.map(r=>r.verseNumbers.join('')).join(''));
  big('A24-66','5057259'+rows[8].actualVerses,true);
  const a24t41=span(3,82,9,127),a24t41tot=spanTotals(a24t41);
  set('A24-67',{numbered:a24t41tot.numbered},a24t41);
  const a24t41sum=span(3,81,9,127);
  set('A24-68',{verseSum:spanTotals(a24t41sum).verseSum},{rows:a24t41sum,tableFirstRowSum:16860,intervalExcluding3_81:a24t41tot.verseSum,explanation:'Table 41 gives 119 verses of Sura 3 for the count, but its sum of 16,860 includes 3:81. These are two distinct table-specified boundaries.'});
  const through378=hits.filter(h=>h.sura<3||h.sura===3&&h.verse<=78),from378=hits.filter(h=>(h.sura>3||h.sura===3&&h.verse>=78)&&h.sura<=9);
  set('A24-69',{occurrences:sum(through378.map(h=>h.count)),markerAt378:through378.some(h=>h.sura===3&&h.verse===78)});
  const after378=from378.filter(h=>!(h.sura===3&&h.verse===78));
  set('A24-70',{occurrences:sum(after378.map(h=>h.count))},{hits:after378,including3_78:sum(from378.map(h=>h.count)),markersAt3_78:sum(from378.filter(h=>h.sura===3&&h.verse===78).map(h=>h.count)),sura3TableCount:132,explanation:'Table 42 gives 132 for the remaining part of Sura 3; the published English-marker count after 3:78 agrees. Including 3:78 gives three additional markers.'});

  // Appendix 38: arithmetic on explicitly stated quantities only, not scientific validation.
  set('A38-02',{quotient:Math.floor(76/19),remainder:76%19},{documentedInput:76});
  set('A38-03',{quotient:Math.floor(209/19),remainder:209%19},{documentedInput:209});
  set('A38-04',{dayQuotient:Math.floor(266/19),dayRemainder:266%19,weekQuotient:Math.floor(38/19),weekRemainder:38%19},{documentedInputs:[266,38]});

  // Selected Quran footnotes, using the published verse labels and explicit inputs only.
  set('F005-38',{first:5+38,second:12+31,interval:50-31},{references:[[5,38],[12,31],[12,50]]});
  set('F009-24',{total:505+725+24},{documentedValues:[505,725],reference:'9:24'});
  big('F009-33A','505725933619',true);
  const foot933=span(9,33,61,9),foot933tot=spanTotals(foot933);
  set('F009-33B',{numbered:foot933tot.numbered,total:foot933tot.numbered+9+33+61+9+1230},foot933);
  set('F009-33C',{total:7858+120+3902+1230},{documentedValues:[7858,120,3902,1230],inclusiveObservedCount:foot933tot.numbered,explanation:'The published-input sum matches. The separate inclusive verse range check differs; the arithmetic does not independently validate the input 3,902.'});
  const aloneRefs=[[7,[70]],[39,[45]],[40,[12,84]],[60,[4]]];
  set('F017-46',{total:sum(aloneRefs.map(r=>r[0]+sum(r[1])))},{documentedReferences:aloneRefs});
  set('F027-82',{total:digitSum(27)+digitSum(82)},{reference:'27:82'});
  set('F072-01',{first:504+rows[71].actualVerses,second:1230+72+rows[71].actualVerses,digitTotal:digitSum(72)+digitSum(rows[71].actualVerses)},{documentedValues:[504,1230],numbered:rows[71].actualVerses});
  set('F081-19',{total:81+19+505+725},{documentedValues:[505,725]});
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
const api={inspect,division,calculate,evaluate,evidenceTables};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
if(typeof document==='undefined')return;
const el=id=>document.getElementById(id), make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const labels={structure:'AEV structure',marker:'AEV English marker',displayed:'Displayed Arabic phrase',partial:'Partial / documented input',documented:'Documented-input arithmetic',arabic:'Arabic corpus needed',review:'Method review needed'};
let catalog, records, controller, fullResult;
const sourceName=source=>{const m=/^(appendix|sura)-(\d{3})\.html$/.exec(source);if(m)return (m[1]==='appendix'?'Appendix ':'Sura ')+Number(m[2]);const image=/table-(\d+)\.png$/.exec(source);return image?'Original Table '+Number(image[1])+' image':source.endsWith('.png')?'Original source image':source.replace('.html','');};
const sourceLink=(source,label)=>{const a=make('a',label||sourceName(source));a.href=source;return a;};
function pretty(obj){return Object.entries(obj||{}).map(([k,v])=>k.replace(/([a-z])([A-Z])/g,'$1 $2')+': '+(typeof v==='number'?v.toLocaleString('en-US'):v)).join(' · ');}
function render(){
  const keyword=el('register-search').value.toLowerCase().trim(),filter=el('register-filter').value;
  const shown=records.filter(f=>(filter==='all'||filter===f.basis||filter===f.status||filter===f.source||f.links.includes(filter)||filter==='footnotes'&&f.source.startsWith('sura-'))&&[f.id,f.title,sourceName(f.source),f.expected,f.section,f.method].join(' ').toLowerCase().includes(keyword));
  const body=el('register-findings');body.replaceChildren();
  for(const f of shown){
    const card=make('article',undefined,'register-card');
    const top=make('div',undefined,'register-top');top.append(make('span',f.id+' · '+labels[f.basis],'register-label'));
    const state=f.status==='match'?'Matches':f.status==='mismatch'?(f.id==='T11-PROSE'?'Source-text difference':'Difference — review'):f.values?'Ready to check':'Pending';
    top.append(make('span',state,'register-state '+(f.status||'pending')));card.append(top,make('h3',f.title),make('p',f.expected,'register-expected'),make('p',f.method));
    const links=make('p',undefined,'register-links');links.append(sourceLink(f.source,sourceName(f.source)+' — '+f.section));
    for(const s of f.links)links.append(sourceLink(s));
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
    insist(!signal.aborted,'Scan cancelled.');el('register-status').textContent='Reading documented Appendix 1 and 29 tables…';
    const [app1,app29]=await Promise.all([getDoc('appendix-001.html',signal),getDoc('appendix-029.html',signal)]);
    insist(!signal.aborted,'Scan cancelled.');const calculated=calculate(data,keyRows,evidenceTables(app1,[8,9,11,14]),evidenceTables(app29,[1,2,3,4]));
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
