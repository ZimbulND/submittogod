const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p)),engine=require('../../search.js');
const m=JSON.parse(read('search-data/manifest.json'));
assert.equal(m.counts.numberedVerses,6234);assert.equal(m.counts.unnumberedOpenings,112);assert.equal(m.counts.continuationRows,6);assert.equal(m.counts.suras,114);assert.equal(m.counts.appendices,38);assert.equal(m.counts.footnotes,414);
for(const [p,hash] of Object.entries(m.sources))assert.equal(crypto.createHash('sha256').update(read(p)).digest('hex'),hash,p);
const entries=[];
for(const s of m.shards){const raw=read('search-data/'+s.file);assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),s.sha256);const rows=JSON.parse(raw);assert.equal(rows.length,s.count);for(const row of rows){assert(engine.validRow(row));assert(fs.existsSync(path.join(root,row[1].split('#')[0])));entries.push({kind:s.kind,row});}}
const refs=entries.filter(e=>e.kind==='verse');assert.equal(refs.length,6234);assert.equal(new Set(refs.map(e=>e.row[1])).size,6234);
assert.equal(new Set(entries.filter(e=>e.kind==='appendix').map(e=>e.row[1])).size,38);
function find(q,kind){return engine.findMatches(kind?entries.filter(e=>e.kind===kind):entries,engine.parseQuery(q));}
for(const [ref,url] of [['22:5','sura-022.html#v-5'],['Quran 17:36','sura-017.html#v-36'],['1:1','sura-001.html#v-1'],['114:6','sura-114.html#v-6']]){const r=find(ref);assert.equal(r.length,1);assert.equal(r[0].row[1],url);}
assert.equal(find('9:129').length,0);
assert.equal(find('114:7').length,0);
assert.equal(find('Sura 96')[0].row[1],'sura-096.html');
assert.equal(find('Appendix 23')[0].row[1],'appendix-023.html');
assert(find('resurrection','verse').length>0);
assert(find('"GOD is the Truth"','verse').some(x=>x.row[1]==='sura-022.html#v-6'));
assert(find('gematrical','footnote').some(x=>x.row[1].startsWith('sura-001.html')));
assert(find('mathematical miracle','appendix').some(x=>x.row[1]==='appendix-001.html'));
assert(find('Code 19','page').some(x=>x.row[1]==='verification.html'));
assert.equal(find('zzzznomatch12345').length,0);
assert(!engine.validRow(['x','javascript:alert(1)','x']));
assert(!engine.validRow(['x','https://other.com/x','x']));
assert(engine.snippet('a '.repeat(600),engine.parseQuery('a')).length<=290);
console.log('PASS: exact source hashes, shard hashes, 6,234 distinct verse references, 38 appendix destinations, footnotes, query scopes, direct references, phrases, no-match, unsafe paths and snippets.');
