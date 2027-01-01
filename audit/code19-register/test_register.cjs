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
assert.equal(findings.filter(f=>f.status==='match').length,58);
assert.equal(findings.filter(f=>f.status==='pending').length,7);
assert.deepEqual(findings.filter(f=>f.status==='mismatch').map(f=>f.id),['T11-PROSE']);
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
console.log('Full register checks passed; source hashes, continuation rules, exact division, mismatch and incomplete-scan handling verified.');
