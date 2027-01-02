/* Code 19 verification workspace. Pure arithmetic/parser functions are also
 * exported for local tests. Canonical AEV pages are never edited. */
(function (root) {
  'use strict';
  const range = (a, b) => Array.from({length:b-a+1}, (_,i)=>a+i);
  const sum = numbers => numbers.reduce((a,b)=>a+b,0);
  const same = (a,b) => a.length === b.length && a.every((n,i)=>n===b[i]);
  const clean = value => String(value || '').replace(/\s+/g,' ').trim();
  const ensure = (ok, message) => { if(!ok) throw new Error(message); };
  const suraPath = n => 'sura-' + String(n).padStart(3,'0') + '.html';
  const phrase = /In the name of GOD, Most Gracious, Most Merciful/gi;
  const opening = /^In the name of GOD, Most Gracious, Most Merciful\.?\*?$/i;
  const numbered = /^(\d+)\.\s/;
  const checkKeys = ['chapters','basmalah','verse-total','basmalah-total','embryo','missing','initials','key','long-number'];

  function divide(value) {
    const digits = String(value).replace(/\s+/g,'');
    ensure(/^\d{1,2000}$/.test(digits), 'Enter 1–2,000 decimal digits; spaces are allowed.');
    const integer = BigInt(digits);
    return {input:digits, divisor:'19', quotient:String(integer/19n), remainder:String(integer%19n), divisible:integer%19n===0n};
  }
  function equation(value) {
    const d = divide(value);
    return d.input + ' ÷ 19 = ' + d.quotient + ', remainder ' + d.remainder;
  }
  function chapterIndex(doc) {
    const chapters = [];
    for (const row of doc.querySelectorAll('table tr')) {
      const cells = Array.from(row.querySelectorAll('td'));
      if (!cells.length || !/^\d+$/.test(clean(cells[0].textContent))) continue;
      ensure(cells.length===4, 'Unexpected numeric row in the chapter index.');
      const n = Number(clean(cells[0].textContent));
      const href = row.querySelector('a[href]')?.getAttribute('href');
      const match = /^\/?sura-(\d{3})(?:\.html)?$/.exec(href || '');
      const count = clean(cells[3].textContent);
      ensure(match && Number(match[1])===n && /^\d+$/.test(count) && Number(count)>0 && Number(count)<=300,
        'Invalid chapter row: ' + n);
      chapters.push({sura:n,verses:Number(count)});
    }
    ensure(same(chapters.map(c=>c.sura),range(1,114)), 'Expected exactly one index row for each sura, in order.');
    return chapters;
  }
  const initialPrefix=/^((?:(?:‘A|[A-Z])\.\s*)+)(?:\*|,|\s|$)/;
  function initialGroups(verseTexts) {
    const initial=text=>{
      if(/^NuN,?\*/.test(text||''))return 'NuN';
      const m=initialPrefix.exec(text||'');
      return m?m[1].replace(/\s+/g,''):null;
    };
    const first=initial(verseTexts[0]), groups=first?[first]:[];
    if(first==='H.M.'){
      const second=initial(verseTexts[1]);
      if(second)groups.push(second);
    }
    return groups;
  }
  function analyzeSura(doc, expected) {
    const rows = Array.from(doc.querySelectorAll('div.verse'), row=>clean(row.textContent));
    ensure(rows.length>0, 'No verse rows found in Sura ' + expected.sura + '.');
    const numbers = rows.map(t=>numbered.exec(t)).filter(Boolean).map(m=>Number(m[1]));
    const first = rows[0], second = rows[1] || '';
    const unnumberedOpening = opening.test(first);
    const numberedOpening = /^1\.\s+In the name of GOD, Most Gracious, Most Merciful\.?\*?$/i.test(first);
    const embeddedAt30 = rows.filter(t=>/^30\.\s/.test(t) && /In the name of GOD, Most Gracious, Most Merciful/i.test(t)).length;
    const phraseCount = sum(rows.map(t=>Array.from(t.matchAll(phrase)).length));
    const expectedOpening = expected.sura!==1 && expected.sura!==9;
    const expectedPhraseCount = expected.sura===9?0:expected.sura===27?2:1;
    const sequenceOK = same(numbers,range(1,expected.verses));
    const openingOK = unnumberedOpening===expectedOpening && numberedOpening===(expected.sura===1)
      && (expectedOpening ? /^1\.\s/.test(second) : /^1\.\s/.test(first))
      && embeddedAt30===(expected.sura===27?1:0) && phraseCount===expectedPhraseCount;
    return {sura:expected.sura,indexVerses:expected.verses,actualVerses:numbers.length,verseNumbers:numbers,
      sumVerseNumbers:sum(numbers),unnumberedOpening,numberedOpening,embeddedAt30,phraseCount,sequenceOK,openingOK,
      groups:initialGroups(rows.filter(t=>numbered.test(t)).map(t=>t.replace(numbered,''))),
      matches:sequenceOK && openingOK};
  }
  function basmalahLetters(phraseText) {
    const words = clean(phraseText).split(' ');
    const counts=words.map(w=>Array.from(w.normalize('NFC')).filter(c=>/\p{Letter}/u.test(c)).length);
    return {words,counts,total:sum(counts)};
  }
  function footnoteRows(doc) {
    const tables=Array.from(doc.querySelectorAll('.fn-block table'));
    const candidates=tables.map(table=>Array.from(table.querySelectorAll('tr'),r=>Array.from(r.querySelectorAll('td'),c=>clean(c.textContent))))
      .filter(rows=>rows.some(r=>r.length===3 && r[0]==='1'));
    ensure(candidates.length===1,'Cannot uniquely identify the Sura 1 footnote table.');
    const rows=candidates[0].filter(r=>r.length===3 && /^\d+$/.test(r[0]));
    ensure(rows.length===7 && rows.every(r=>r.every(v=>/^\d+$/.test(v))), 'Invalid Sura 1 footnote rows.');
    const records=rows.map(r=>({verse:Number(r[0]),letters:Number(r[1]),value:Number(r[2])}));
    ensure(same(records.map(r=>r.verse),range(1,7)) && records.every(r=>r.letters>0&&r.letters<1000&&r.value>0&&r.value<100000), 'Unexpected footnote table structure.');
    return records;
  }
  function keyNumbers(rows) {
    const verseDigits='1'+rows.map(r=>r.verse).join('');
    const letterDigits='1'+rows.map(r=>r.letters).join('');
    const fields=['1',...rows.flatMap(r=>[String(r.letters),String(r.value)])];
    const combined=fields.join(''), reverse=fields.slice().reverse().join('');
    return {verseDigits,letterDigits,combined,reverse,combinedDigits:combined.length,
      equations:[verseDigits,letterDigits,combined,reverse].map(equation)};
  }
  function scanTotals(rows) {
    ensure(rows.length===114 && same(rows.map(r=>r.sura),range(1,114)) && rows.every(r=>r.matches), 'The complete scan must match the index and opening structure.');
    const numberedVerses=sum(rows.map(r=>r.actualVerses));
    const unnumberedBasmalahs=rows.filter(r=>r.unnumberedOpening).length;
    const numberedBasmalahs=rows.filter(r=>r.numberedOpening).length;
    const extraBasmalahs=sum(rows.map(r=>r.embeddedAt30));
    const basmalahs=sum(rows.map(r=>r.phraseCount));
    const totalVerses=numberedVerses+unnumberedBasmalahs;
    const sumSuraNumbers=sum(rows.map(r=>r.sura));
    const sumVerseNumbers=sum(rows.map(r=>r.sumVerseNumbers));
    const grandTotal=sumSuraNumbers+numberedVerses+sumVerseNumbers;
    const matches = numberedVerses===6234 && unnumberedBasmalahs===112 && numberedBasmalahs===1 &&
      extraBasmalahs===1 && basmalahs===114 && totalVerses===6346 && sumSuraNumbers===6555 &&
      sumVerseNumbers===333410 && grandTotal===346199 && divide(grandTotal).divisible;
    return {suras:rows.length,numberedVerses,unnumberedBasmalahs,numberedBasmalahs,extraBasmalahs,basmalahs,totalVerses,
      sumSuraNumbers,sumVerseNumbers,grandTotal,matches};
  }
  async function readCorpus(getDoc) {
    const chapters=chapterIndex(await getDoc('quran-chapters.html')), rows=new Array(chapters.length);
    let next=0;
    async function worker(){
      while(next<chapters.length){
        const i=next++, chapter=chapters[i];
        rows[i]=analyzeSura(await getDoc(suraPath(chapter.sura)),chapter);
        ensure(rows[i].matches,'Published verse sequence or Basmalah structure differs in Sura '+chapter.sura+'.');
      }
    }
    await Promise.all(Array.from({length:6},()=>worker()));
    scanTotals(rows); // Validate the complete, ordered corpus before a whole-Quran result.
    return rows;
  }
  function numericalCombinationOne(rows){
    scanTotals(rows);
    // Appendix 1, first numerical combination: count then every numbered verse label per sura.
    const number=rows.map(r=>String(r.actualVerses)+r.verseNumbers.join('')).join('');
    return {number,digits:number.length,remainder:Number(BigInt(number)%19n)};
  }
  async function quickCheck(key, getDoc, displayedPhrase, getCorpus=()=>readCorpus(getDoc)) {
    switch (key) {
      case 'chapters': {
        const rows=chapterIndex(await getDoc('quran-chapters.html'));
        return {matches:rows.length===114,summary:'The chapter index lists all 114 suras in order.',equations:[equation(rows.length)],
          details:{count:rows.length,chapterNumbers:rows.map(r=>r.sura)},sources:['quran-chapters.html','appendix-001.html'],method:'Count distinct sequential sura numbers in the index; divide by 19.'};
      }
      case 'basmalah': {
        const data=basmalahLetters(displayedPhrase);
        return {matches:same(data.counts,[3,4,6,6]) && data.total===19,summary:'Base-letter count of the displayed Arabic phrase.',
          equations:[data.counts.join(' + ')+' = '+data.total,equation(data.total)],details:{...data,displayedPhrase},
          sources:['sura-001.html#v-1','appendix-001.html'],method:'Count Unicode letters in each displayed Arabic word, excluding spaces and combining vowel marks. This is not a full-corpus count.'};
      }
      case 'verse-total': {
        const rows=chapterIndex(await getDoc('quran-chapters.html'));
        const n=sum(rows.map(r=>r.verses)), documentedUnnumbered=112, total=n+documentedUnnumbered, digitSum=sum(Array.from(String(total),Number));
        return {matches:n===6234 && total===6346 && digitSum===19,summary:'Index verse counts plus the documented unnumbered opening Basmalahs.',
          equations:[n+' + '+documentedUnnumbered+' = '+total,equation(total),String(total).split('').join(' + ')+' = '+digitSum],
          details:{numberedVerses:n,documentedUnnumberedBasmalahs:documentedUnnumbered,totalVerses:total,digitSum,counts:rows},
          sources:['quran-chapters.html','appendix-001.html'],method:'Sum the index verse-count column, add 112 from Appendix 1, and compute the digit sum. Use the full scan for direct page counting.'};
      }
      case 'basmalah-total': {
        const rows=await getCorpus(), t=scanTotals(rows);
        return {matches:t.basmalahs===114 && t.unnumberedBasmalahs===112 && t.numberedBasmalahs===1 && t.extraBasmalahs===1,
          summary:'The translated Basmalah appears 114 times in the published AEV.',
          equations:[t.unnumberedBasmalahs+' + '+t.numberedBasmalahs+' + '+t.extraBasmalahs+' = '+t.basmalahs,equation(t.basmalahs)],
          details:{unnumberedOpenings:t.unnumberedBasmalahs,numberedOpeningAt1_1:t.numberedBasmalahs,embeddedAt27_30:t.extraBasmalahs,bySura:rows.map(r=>({sura:r.sura,occurrences:r.phraseCount}))},
          sources:['appendix-001.html','appendix-029.html','sura-001.html','sura-009.html','sura-027.html'],
          method:'Read all 114 AEV suras and count translated Basmalah occurrences in their verse rows. This counts the published translation, not the original Arabic corpus.'};
      }
      case 'initials': {
        const rows=await getCorpus();
        scanTotals(rows);
        const initialed=rows.filter(r=>r.groups.length).map(r=>({sura:r.sura,groups:r.groups}));
        const total=sum(initialed.map(r=>r.sura));
        return {matches:initialed.length===29 && total===822,summary:'29 suras begin with Quranic initials in the AEV.',
          equations:['Initialed suras: '+initialed.length,'Sum of their sura numbers: '+total],
          details:{initialedSuras:initialed,suraSum:total},sources:['appendix-001.html'],
          method:'Identify the documented transliterated initial prefixes in the first numbered verse (and the second initial group in Sura 42). This is not a count of Arabic initial letters.'};
      }
      case 'long-number': {
        const data=numericalCombinationOne(await getCorpus());
        return {matches:data.digits===12692 && data.remainder===0,summary:'The first documented long number is constructed directly from the AEV verse counts and labels.',
          equations:[data.digits.toLocaleString('en-US')+' digits',data.digits+' ÷ 19 = '+Math.floor(data.digits/19)+', remainder '+data.digits%19,'The complete integer ÷ 19: remainder '+data.remainder],
          details:{construction:'For every sura in order, concatenate the actual verse count and individual numbered verse labels.',...data},
          sources:['appendix-001.html'],method:'Concatenate the numeric fields exactly as documented and calculate the remainder using integer arithmetic without rounding. Inspect the complete integer below or download it.'};
      }
      case 'embryo': {
        const chapters=chapterIndex(await getDoc('quran-chapters.html'));
        const row=analyzeSura(await getDoc(suraPath(96)),chapters[95]);
        const span=chapters.filter(c=>c.sura>=96).length;
        return {matches:row.matches && row.actualVerses===19 && span===19,summary:'Sura 96 has 19 numbered verses and is the 19th sura from the end.',
          equations:[equation(row.actualVerses),'114 − 96 + 1 = '+span,equation(span)],details:{...row,inclusiveSpan:span},
          sources:['sura-096.html#v-1','quran-chapters.html','appendix-001.html'],method:'Read numbered verse rows directly; count the index rows from Sura 96 through 114, inclusive.'};
      }
      case 'missing': {
        const chapters=chapterIndex(await getDoc('quran-chapters.html'));
        const [d9,d27]=await Promise.all([getDoc(suraPath(9)),getDoc(suraPath(27))]);
        const a=analyzeSura(d9,chapters[8]), b=analyzeSura(d27,chapters[26]);
        const numbers=chapters.filter(c=>c.sura>=9&&c.sura<=27).map(c=>c.sura);
        const total=sum(numbers);
        return {matches:a.matches && b.matches && !a.unnumberedOpening && b.unnumberedOpening && b.embeddedAt30===1 && numbers.length===19 && total===342,
          summary:'Sura 9 lacks its opening Basmalah; Sura 27 includes its opening and an additional occurrence at 27:30.',
          equations:['27 − 9 + 1 = '+numbers.length,numbers.join(' + ')+' = '+total,equation(total)],
          details:{sura9:{opening:a.unnumberedOpening,occurrences:a.phraseCount},sura27:{opening:b.unnumberedOpening,embeddedAt30:b.embeddedAt30,occurrences:b.phraseCount},inclusiveSuraNumbers:numbers,sum:total},
          sources:['sura-009.html#v-1','sura-027.html#v-30','appendix-029.html','appendix-001.html'],method:'Inspect translated verse rows, count inclusive chapter numbers, and sum them.'};
      }
      case 'key': {
        const doc=await getDoc(suraPath(1));
        const a=analyzeSura(doc,{sura:1,verses:7});
        const rows=footnoteRows(doc);
        const data=keyNumbers(rows);
        const expected=['11234567','119171211191843','11978617581126181124119836181072436009','60094310721883619241116181258117786191'];
        // Compare the exact forward concatenation and component reversal; calculate without floating-point rounding.
        const matches=a.matches && data.verseDigits===expected[0] && data.letterDigits===expected[1] &&
          data.combined===expected[2] && data.reverse===expected[3] && data.combinedDigits===38 &&
          [data.verseDigits,data.letterDigits,data.combined,data.reverse].every(n=>divide(n).divisible);
        return {matches,summary:'Sura 1 footnote arithmetic reproduced using its published seven rows.',
          equations:[...data.equations,'Forward combined integer contains '+data.combinedDigits+' digits.'],
          details:{sura:1,rows,...data},sources:['sura-001.html#v-1','appendix-001.html'],
          method:'Concatenate sura number and verse numbers; substitute the documented letter counts; concatenate each letter count and gematrical value after the sura number; reverse the component order. Divide exactly with BigInt.'};
      }
      default: throw new Error('Unknown check.');
    }
  }
  const engine={range,sum,same,divide,chapterIndex,analyzeSura,initialGroups,basmalahLetters,footnoteRows,keyNumbers,scanTotals,readCorpus,numericalCombinationOne,quickCheck};
  if(typeof module!=='undefined' && module.exports) module.exports=engine;
  if(typeof document==='undefined') return;
  root.Code19Engine=engine;
  if(!document.getElementById('run-quick')) return;

  const el=id=>document.getElementById(id);
  const make=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
  const records={};
  let scanRecord=null, scanController=null, runAll=false, quickCorpus=null;
  const cache=new Map();
  const cards=Object.fromEntries(Array.from(document.querySelectorAll('[data-check]'),card=>[card.dataset.check,card]));
  async function getDoc(path,signal) {
    // Allow only fixed, same-origin paths used by the published AEV.
    ensure(/^(quran-chapters\.html|sura-\d{3}\.html)$/.test(path),'Unexpected source path.');
    const controller=new AbortController();
    const abort=()=>controller.abort();
    if(signal?.aborted) abort(); else signal?.addEventListener('abort',abort,{once:true});
    const timer=setTimeout(abort,25000);
    try {
      const response=await fetch(path,{credentials:'same-origin',signal:controller.signal});
      if(!response.ok)throw new Error('Source returned HTTP '+response.status+': '+path);
      const source=await response.text();
      return new DOMParser().parseFromString(source,'text/html');
    } catch(error) {
      if(signal?.aborted)throw new Error('Scan cancelled.');
      if(error.name==='AbortError')throw new Error('Source timed out: '+path);
      throw error;
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort',abort);
    }
  }
  const getCached=path=>{
    if(!cache.has(path)) cache.set(path,getDoc(path).catch(e=>{cache.delete(path);throw e;}));
    return cache.get(path);
  };
  const getQuickCorpus=()=>quickCorpus||(quickCorpus=readCorpus(getCached).catch(e=>{quickCorpus=null;throw e;}));
  function updateSummary(){
    const items=Object.values(records);
    const matched=items.filter(r=>r.status==='match').length;
    const failed=items.filter(r=>r.status==='error').length;
    el('quick-summary').textContent=items.length?matched+' of '+checkKeys.length+' quick checks match the documented observations.'+(failed?' '+failed+' need investigation or retry.':''):'';
    const downloadable=items.length>0 || scanRecord!==null;
    el('export-results').disabled=!downloadable;
    if(downloadable)el('export-status').textContent='The record contains the checks completed in this session.';
  }
  function setState(card,state,label){
    const x=card.querySelector('.check-state');
    x.dataset.state=state;x.textContent=label;
  }
  function renderQuick(card,record){
    const wrap=card.querySelector('.check-result');wrap.replaceChildren();
    const box=make('div',undefined,'result-box'+(record.status==='error'?' error':''));
    box.append(make('p',record.error||record.summary));
    if(record.equations?.length){
      const list=make('ul');
      const equations=record.equations;
      // Presentation only: retain the complete exact divisions in an accessible disclosure.
      const longDivisions=record.key==='key' && record.status==='match' && equations.length===5
        ? equations.slice(2,4).map(line=>line.match(/^(\d+) ÷ 19 = (\d+), remainder (\d+)$/))
        : [];
      if(longDivisions.length===2 && longDivisions.every(Boolean)){
        for(const line of equations.slice(0,2))list.append(make('li',line));
        longDivisions.forEach((parts,i)=>list.append(make('li',
          (i===0?'Forward':'Reversed')+' '+parts[1].length+'-digit calculation: remainder '+parts[3])));
        list.append(make('li',equations[4]));
        box.append(list);
        const details=make('details',undefined,'long-calculations'), full=make('ul');
        for(const line of equations.slice(2,4))full.append(make('li',line));
        details.append(make('summary','Show both complete long-number divisions'),full);
        box.append(details);
      }else{
        for(const line of equations)list.append(make('li',line));
        box.append(list);
      }
    }
    if(record.method)box.append(make('p',record.method,'scope-note'));
    if(record.details){
      const details=make('details');details.append(make('summary','Inspect the observed inputs'),make('pre',JSON.stringify(record.details,null,2)));box.append(details);
    }
    wrap.append(box);
  }
  async function runOne(key){
    if(!runAll && !checkKeys.some(k=>cards[k].querySelector('.check-state').dataset.state==='running')){cache.clear();quickCorpus=null;}
    const card=cards[key],button=card.querySelector('button');
    button.disabled=true;runQuick.disabled=true;setState(card,'running','Checking…');
    card.querySelector('.check-result').replaceChildren();
    delete records[key];
    try {
      const result=await quickCheck(key,getCached,el('basmalah-phrase').textContent,getQuickCorpus);
      records[key]={key,...result,status:result.matches?'match':'error',checkedAt:new Date().toISOString()};
      if(!result.matches)records[key].error='Observed values did not match the documented calculation. Inspect the inputs and source.';
    } catch(error) {
      records[key]={key,status:'error',error:error.message,checkedAt:new Date().toISOString()};
    }
    setState(card,records[key].status,records[key].status==='match'?'Matches':'Needs review');
    renderQuick(card,records[key]);button.disabled=runAll;
    if(!runAll && !checkKeys.some(k=>cards[k].querySelector('.check-state').dataset.state==='running'))runQuick.disabled=false;
    updateSummary();
  }
  for(const key of checkKeys){
    const button=cards[key].querySelector('button');
    button.hidden=false;button.addEventListener('click',()=>runOne(key));
  }
  const runQuick=el('run-quick');runQuick.hidden=false;
  runQuick.addEventListener('click',async()=>{
    if(runAll || checkKeys.some(k=>cards[k].querySelector('.check-state').dataset.state==='running'))return;
    runAll=true;runQuick.disabled=true;cache.clear();quickCorpus=null;
    checkKeys.forEach(k=>cards[k].querySelector('button').disabled=true);
    try {for(const key of checkKeys)await runOne(key);}
    finally {runAll=false;runQuick.disabled=false;checkKeys.forEach(k=>cards[k].querySelector('button').disabled=false);}
  });
  const start=el('start-scan'),cancel=el('cancel-scan');
  start.hidden=false;
  cancel.addEventListener('click',()=>{if(scanController){cancel.disabled=true;scanController.abort();el('scan-status').textContent='Cancelling the scan…';}});
  function renderScan(record){
    const target=el('scan-results');target.replaceChildren();
    const details=el('scan-details'),body=el('scan-table').querySelector('tbody');body.replaceChildren();
    for(const row of record.rows){
      const tr=make('tr');tr.dataset.status=row.matches?'match':'error';
      const cell=make('td'),a=make('a',String(row.sura));a.href=suraPath(row.sura);cell.append(a);tr.append(cell);
      for(const v of [row.indexVerses,row.actualVerses??'Unavailable',row.unnumberedOpening?'Unnumbered':row.numberedOpening?'Numbered (1:1)':row.actualVerses===undefined?'—':'None',row.matches?'Matches':row.error||'Mismatch'])tr.append(make('td',String(v)));
      body.append(tr);
    }
    details.hidden=record.rows.length===0;
    const box=make('div',undefined,'result-box'+(record.status==='match'?'':' error'));
    box.append(make('p',record.summary));
    if(record.totals){
      const t=record.totals;
      const metrics=make('div',undefined,'scan-metrics');
      for(const [value,label] of [[t.suras,'Suras scanned'],[t.numberedVerses,'Numbered verses'],[t.unnumberedBasmalahs,'Unnumbered openings'],[t.totalVerses,'Total verses']]){
        const metric=make('div',undefined,'metric');metric.append(make('strong',value.toLocaleString('en-US')),make('span',label));metrics.append(metric);
      }
      box.append(metrics);
      const ul=make('ul');
      for(const line of record.equations)ul.append(make('li',line));
      box.append(ul,make('p','The translated Basmalah phrase appears '+t.basmalahs+' times: '+t.unnumberedBasmalahs+' unnumbered openings, '+t.numberedBasmalahs+' numbered opening (1:1), and '+t.extraBasmalahs+' occurrence within 27:30.','scope-note'));
    }
    target.append(box);
  }
  start.addEventListener('click',async()=>{
    if(scanController)return;
    scanController=new AbortController();const signal=scanController.signal;
    start.disabled=true;cancel.hidden=false;cancel.disabled=false;
    el('progress-wrap').hidden=false;el('scan-progress').value=0;el('scan-status').textContent='Reading the chapter index…';
    el('scan-results').replaceChildren();el('scan-details').hidden=true;el('scan-details').open=false;
    scanRecord=null;updateSummary();
    const observed=[];let complete=0;
    try{
      const chapters=chapterIndex(await getDoc('quran-chapters.html',signal));
      let next=0;
      async function worker(){
        while(!signal.aborted){
          const i=next++;if(i>=chapters.length)return;
          const expected=chapters[i];
          try{
            const doc=await getDoc(suraPath(expected.sura),signal);
            if(signal.aborted)return;
            observed.push(analyzeSura(doc,expected));
          }catch(error){
            if(signal.aborted)return;
            observed.push({sura:expected.sura,indexVerses:expected.verses,matches:false,error:error.message});
          }
          complete++;
          el('scan-progress').value=complete;el('scan-status').textContent=complete+' of 114 suras checked.';
        }
      }
      await Promise.all(Array.from({length:6},()=>worker()));
      observed.sort((a,b)=>a.sura-b.sura);
      if(signal.aborted) scanRecord={status:'cancelled',summary:'Scan cancelled. Partial observations only; no whole-Quran totals are reported.',rows:observed};
      else if(observed.length!==114 || observed.some(r=>!r.matches))
        scanRecord={status:'error',summary:'The scan did not match every expected sura. Review the chapter results before drawing a conclusion. No complete totals reported.',rows:observed};
      else{
        const t=scanTotals(observed);
        scanRecord={status:t.matches?'match':'error',summary:t.matches?'All 114 suras match the index, numbered verse sequence, and expected Basmalah structure.':'Observed totals differ from the documented structure.',
          rows:observed,totals:t,equations:[t.numberedVerses+' + '+t.unnumberedBasmalahs+' = '+t.totalVerses,equation(t.totalVerses),
            t.unnumberedBasmalahs+' + '+t.numberedBasmalahs+' + '+t.extraBasmalahs+' = '+t.basmalahs,equation(t.basmalahs),
            t.sumSuraNumbers+' + '+t.numberedVerses+' + '+t.sumVerseNumbers+' = '+t.grandTotal,
            equation(t.grandTotal),t.grandTotal+' = 19 × 19 × '+(t.grandTotal/(19*19))]};
      }
    }catch(error){
      scanRecord={status:signal.aborted?'cancelled':'error',summary:signal.aborted?'Scan cancelled.':error.message,rows:observed};
    }finally{
      if(scanRecord){scanRecord.checkedAt=new Date().toISOString();scanRecord.sources=['quran-chapters.html','sura-001.html through sura-114.html','appendix-001.html','appendix-029.html'];scanRecord.method='Count numbered .verse rows and compare sequence to index. Count unnumbered opening AEV Basmalahs and case-insensitive occurrences of its translated phrase in verse rows. Sum sura numbers, numbered-verse counts, and numbered verse labels.';renderScan(scanRecord);}
      el('scan-status').textContent=scanRecord.status==='match'?'Scan complete — all 114 suras match.':scanRecord.status==='cancelled'?'Scan cancelled — '+observed.length+' partial results.':'Scan needs review — '+observed.length+' results.';
      scanController=null;start.disabled=false;cancel.hidden=true;updateSummary();
    }
  });
  el('export-results').addEventListener('click',()=>{
    const data={format:'SubmitToGod.org Code 19 verification record v1',generatedAt:new Date().toISOString(),sourceSite:location.origin,
      scope:'Verification of documented AEV observations only; no new miracle claims. Published AEV structure, displayed Arabic phrase, and Sura 1 documented footnote values. Not an independent audit of the original Arabic corpus.',
      quickChecks:checkKeys.filter(k=>records[k]).map(k=>records[k]),fullScan:scanRecord};
    const blob=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download='code-19-verification.json';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    el('export-status').textContent='Verification record prepared for download.';
  });
})(typeof window!=='undefined'?window:globalThis);
