const assert=require('node:assert/strict');
const fs=require('node:fs');
const core=require('../../verification.js'), reg=require('../../verification-register.js'), catalog=require('../../verification-register-data.json');
const fixtures=JSON.parse(fs.readFileSync(0,'utf8'));
function doc(d){
 const text=x=>({textContent:x});
 const row=r=>({querySelectorAll:s=>r.cells.map(text),querySelector:s=>r.href?{getAttribute:()=>r.href}:null});
 return {querySelectorAll:s=>s==='table tr'?d.rows.map(row):s==='div.verse'?d.verses.map(text):s==='.fn-block table'?d.footnotes.map(t=>({querySelectorAll:()=>t.map(row)})):[]};
}
const index=core.chapterIndex(doc(fixtures['quran-chapters.html']));
const rows=index.map(e=>reg.inspect(doc(fixtures['sura-'+String(e.sura).padStart(3,'0')+'.html']),e));
const calculated=reg.calculate(rows,core.footnoteRows(doc(fixtures['sura-001.html'])),fixtures['appendix-001.html'],fixtures['appendix-029.html']);
const findings=reg.evaluate(catalog,calculated);
for(const f of findings.filter(x=>x.values))console.log(f.id,f.status,JSON.stringify(f.actual));
assert.equal(findings.filter(f=>f.status==='match').length,144);
assert.equal(findings.filter(f=>f.status==='pending').length,16);
assert.deepEqual(findings.filter(f=>f.status==='mismatch').map(f=>f.id),['T11-PROSE','A02-13','A24-30','F009-33B']);
assert.deepEqual(rows.flatMap(r=>r.continuations.map(c=>[r.sura,c.verse,c.markerCount])),[[12,81,0],[17,110,0],[29,17,2],[42,13,1],[47,38,0],[57,10,2]]);
assert.equal(calculated.results['GOD-01'].details.hits.reduce((a,h)=>a+h.count,0),2698);
assert.equal(calculated.results['GOD-02'].actual.sum,118123);
assert.equal(calculated.results['SF-15'].actual.sets,14);
assert.throws(()=>reg.calculate(rows.slice(0,-1),[]),/Complete ordered/);
for(const f of findings.filter(f=>f.id.startsWith('NC-')||/^T2[789]$/.test(f.id)||['B29-11','B29-12'].includes(f.id)))assert.equal(BigInt(f.details.number)%19n,0n,f.id);
assert.equal(reg.division('123456789012345678901234567890').remainder,Number(123456789012345678901234567890n%19n));
assert.equal(reg.evaluate({...catalog,findings:[{id:'SF-02',values:{suras:115}}]},calculated)[0].status,'mismatch');
assert.deepEqual(calculated.results['T26'].actual,{suras:85,suraSum:5733,numbered:3491,verseSum:146842,total:156066});
assert.deepEqual(calculated.results['T16'].actual,{suras:29,suraSum:822,numbered:2743,verseSum:186568,total:190133});
assert.deepEqual(calculated.results['T18'].actual,{suraSum:1798,verseSum:634,total:2432,occurrences:57});
assert.equal(calculated.results['T11-PROSE'].actual.quotient,2328);
assert.equal(calculated.results['T11'].actual.remainder,0);
assert.equal(calculated.results['B29-07'].actual.matchingRows,19);
for(const id of ['B29-08','B29-09'])assert.equal(calculated.results[id].actual.matchingRows,19);
assert.equal(calculated.results['B29-10'].actual.matchingRows,7);
assert.throws(()=>reg.calculate(rows,core.footnoteRows(doc(fixtures['sura-001.html'])),{},fixtures['appendix-029.html']),/Unexpected published Table/);
// Published-input mutation must not silently pass.
const changed=JSON.parse(JSON.stringify(fixtures['appendix-029.html']));changed[1][0][1]='101';
const mutation=reg.calculate(rows,core.footnoteRows(doc(fixtures['sura-001.html'])),fixtures['appendix-001.html'],changed);
assert.equal(reg.evaluate(catalog,mutation).find(f=>f.id==='B29-07').status,'mismatch');
assert.deepEqual(calculated.results['A02-07'].details.rows,[{sura:1,numbered:7,verseSum:28},{sura:2,numbered:185,verseSum:17205}]);
assert.deepEqual(calculated.results['A02-26'].details.at(-1),{sura:36,numbered:2,verseSum:3});
assert.deepEqual(calculated.results['A02-29'].details[0],{sura:2,numbered:101,verseSum:23836});
assert.deepEqual(calculated.results['A02-29'].details.at(-1),{sura:36,numbered:3,verseSum:6});
assert.deepEqual(calculated.results['A24-37'].details.map(r=>r.sura),[9,45,54,72]);
// Exact BigInt validation for every new long-number construction, including the disclosed unresolved difference.
for(const id of ['A02-11','A24-63','A24-64','A24-65','A24-66','F009-33A'])assert.equal(BigInt(calculated.results[id].details.number)%19n,0n,id);
assert.equal(BigInt(calculated.results['A02-13'].details.number)%19n,4n);
assert.deepEqual(calculated.results['A02-12'].details[0],{sura:2,numbered:100,verseSum:23650});
assert.deepEqual(calculated.results['A24-30'].actual,{suraDigitSum:259,verseDigitSum:240,total:499});
assert.equal(calculated.results['A24-30-LIST'].actual.total,266);
assert.equal(calculated.results['A24-67'].details[0].numbered,119);
assert.equal(calculated.results['A24-68'].details.rows[0].verseSum,16860);
assert.equal(calculated.results['A24-68'].details.intervalExcluding3_81,85609);
assert.equal(calculated.results['A24-70'].details.including3_78,915);
assert.equal(calculated.results['A24-70'].details.markersAt3_78,3);
assert.equal(calculated.results['A24-70'].details.hits.filter(x=>x.sura===3).reduce((a,x)=>a+x.count,0),132);
assert.equal(calculated.results['F009-33B'].actual.numbered,3903);
assert.equal(calculated.results['F009-33C'].actual.total,13110);
for(const id of ['A38-01-P','A38-02-P','A38-03-P','A38-04-P'])assert.equal(findings.find(f=>f.id===id).status,'pending');
assert.equal(new Set(findings.map(f=>f.id)).size,findings.length);
console.log('Full register checks passed; source hashes, continuation rules, exact division, mismatch and incomplete-scan handling verified.');

// Visitor examples use the same published AEV data and fixed constructions; they never
// substitute a known result for the source read. All complete technical findings remain.
(async()=>{
  const getDoc=async path=>{assert.ok(fixtures[path],path);return doc(fixtures[path]);};
  const corpus=await core.readCorpus(getDoc);
  assert.equal(corpus.length,114);
  assert.deepEqual(corpus.map(r=>r.groups),rows.map(r=>r.groups));
  const selected=['chapters','basmalah','verse-total','basmalah-total','embryo','missing','initials','key','long-number'];
  const results=Object.fromEntries(await Promise.all(selected.map(async key=>[key,await core.quickCheck(key,getDoc,'بسم الله الرحمن الرحيم',async()=>corpus)])));
  for(const key of selected)assert.equal(results[key].matches,true,key);
  assert.equal(results['basmalah-total'].details.unnumberedOpenings,112);
  assert.equal(results['basmalah-total'].details.numberedOpeningAt1_1,1);
  assert.equal(results['basmalah-total'].details.embeddedAt27_30,1);
  assert.equal(results.initials.details.initialedSuras.length,29);
  assert.equal(results.initials.details.suraSum,822);
  assert.equal(results['long-number'].details.digits,12692);
  assert.equal(results['long-number'].details.number,calculated.results['NC-01'].details.number);
  assert.equal(BigInt(results['long-number'].details.number)%19n,0n);
  assert.throws(()=>core.numericalCombinationOne(corpus.slice(0,-1)),/complete scan/i);
  const incorrect=corpus.map(r=>r.sura===96?{...r,matches:false}:r);
  assert.throws(()=>core.numericalCombinationOne(incorrect),/complete scan/i);
  await assert.rejects(()=>core.readCorpus(async path=>{if(path==='sura-009.html')throw Error('Source unavailable');return getDoc(path);}),/Source unavailable/);
  const omitted=await core.quickCheck('basmalah',getDoc,'بسم الله الرحمن');
  assert.equal(omitted.matches,false);
  console.log('PASS: all nine visitor examples match; corpus results agree with the complete register; missing or partial source scans and malformed phrase counts are rejected.');
})().catch(error=>{console.error(error);process.exitCode=1;});
