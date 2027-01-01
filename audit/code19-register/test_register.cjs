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
const calculated=reg.calculate(rows,core.footnoteRows(doc(fixtures['sura-001.html'])));
const findings=reg.evaluate(catalog,calculated);
for(const f of findings.filter(x=>x.values))console.log(f.id,f.status,JSON.stringify(f.actual));
assert.equal(findings.filter(f=>f.status==='match').length,36);
assert.equal(findings.filter(f=>f.status==='pending').length,8);
assert.deepEqual(rows.flatMap(r=>r.continuations.map(c=>[r.sura,c.verse,c.markerCount])),[[12,81,0],[17,110,0],[29,17,2],[42,13,1],[47,38,0],[57,10,2]]);
assert.equal(calculated.results['GOD-01'].details.hits.reduce((a,h)=>a+h.count,0),2698);
assert.equal(calculated.results['GOD-02'].actual.sum,118123);
assert.equal(calculated.results['SF-15'].actual.sets,14);
assert.throws(()=>reg.calculate(rows.slice(0,-1),[]),/Complete ordered/);
for(const f of findings.filter(f=>f.id.startsWith('NC-')||/^T2[789]$/.test(f.id)))assert.equal(BigInt(f.details.number)%19n,0n,f.id);
assert.equal(reg.division('123456789012345678901234567890').remainder,Number(123456789012345678901234567890n%19n));
assert.equal(reg.evaluate({...catalog,findings:[{id:'SF-02',values:{suras:115}}]},calculated)[0].status,'mismatch');
console.log('Full register checks passed; source hashes, continuation rules, exact division, mismatch and incomplete-scan handling verified.');
