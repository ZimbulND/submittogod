const assert=require('node:assert/strict');
const fs=require('node:fs');
const engine=require('../../verification.js');
const data=JSON.parse(fs.readFileSync(0,'utf8'));
const fakeRow=r=>({
  querySelectorAll(s){assert.equal(s,'td');return r.cells.map(textContent=>({textContent}));},
  querySelector(s){assert.equal(s,'a[href]');return r.href?{getAttribute(k){assert.equal(k,'href');return r.href;}}:null;}
});
const dom=d=>({
  querySelectorAll(s){
    if(s==='table tr')return d.rows.map(fakeRow);
    if(s==='div.verse')return d.verses.map(textContent=>({textContent}));
    if(s==='.fn-block table')return d.footnotes.map(t=>({querySelectorAll(s){assert.equal(s,'tr');return t.map(fakeRow);}}));
    throw new Error('Unexpected selector: '+s);
  }
});
const getDoc=async p=>{assert.ok(data[p]);return dom(data[p]);};
(async()=>{
 const ref=data['quran-chapters.html'];
 const index=engine.chapterIndex(dom(ref));
 assert.equal(index.length,114);
 const results=[];
 for(const row of index){
   const p='sura-'+String(row.sura).padStart(3,'0')+'.html';
   const result=engine.analyzeSura(await getDoc(p),row);
   assert.ok(result.matches,'Mismatch Sura '+row.sura);
   results.push(result);
 }
 const totals=engine.scanTotals(results);
 assert.deepEqual(totals,{suras:114,numberedVerses:6234,unnumberedBasmalahs:112,numberedBasmalahs:1,
   extraBasmalahs:1,basmalahs:114,totalVerses:6346,sumSuraNumbers:6555,sumVerseNumbers:333410,grandTotal:346199,matches:true});
 console.log('PASS 114 actual AEV sura source files:',JSON.stringify(totals));
 for(const key of ['chapters','basmalah','verse-total','embryo','missing','key']){
  const r=await engine.quickCheck(key,getDoc,data.displayed_phrase);
  assert.equal(r.matches,true,key);
  console.log('PASS',key,r.equations.join(' | '));
 }
 const pretty=structuredClone(ref);
 pretty.rows.forEach(row=>{if(row.href)row.href='/'+row.href.replace(/\.html$/,'');});
 assert.deepEqual(engine.chapterIndex(dom(pretty)),index);console.log('PASS Netlify extensionless links');
 const missing=structuredClone(ref);missing.rows.splice(10,1);
 assert.throws(()=>engine.chapterIndex(dom(missing)));console.log('PASS missing index row rejected');
 const invalid=structuredClone(ref);invalid.rows[1].href='/sura-999';
 assert.throws(()=>engine.chapterIndex(dom(invalid)));console.log('PASS mismatched link rejected');
 const wrong=structuredClone(data['sura-096.html']);wrong.verses=wrong.verses.filter(v=>!/^14\.\s/.test(v));
 assert.equal(engine.analyzeSura(dom(wrong),index[95]).matches,false);console.log('PASS missing verse detected');
 const duplicate=structuredClone(data['sura-096.html']);duplicate.verses.push('19. duplicate');
 assert.equal(engine.analyzeSura(dom(duplicate),index[95]).matches,false);console.log('PASS duplicate numbered verse detected');
 const wrongOpening=structuredClone(data['sura-009.html']);wrongOpening.verses.unshift('In the name of GOD, Most Gracious, Most Merciful');
 assert.equal(engine.analyzeSura(dom(wrongOpening),index[8]).matches,false);console.log('PASS unauthorized opening detected');
 assert.throws(()=>engine.scanTotals(results.slice(0,113)));console.log('PASS partial scan cannot report full totals');
 assert.equal(engine.divide('1 1 2 3 4 5 6 7').quotient,'591293');
 assert.equal(engine.divide('20').remainder,'1');
 assert.equal(engine.divide('9'.repeat(2000)).input.length,2000);
 for(const input of ['','19abc','-19','1.9','9'.repeat(2001)])assert.throws(()=>engine.divide(input));
 console.log('PASS exact large-integer arithmetic and invalid-input rejection');
})().catch(e=>{console.error(e);process.exitCode=1;});
