"""Build source-linked review inventory from pinned AEV HTML. Requires lxml."""
from pathlib import Path
from lxml import html
import re, json, hashlib
ROOT=Path(__file__).resolve().parents[2]
clean=lambda s: ' '.join(s.split())
A='appendix-001.html'
findings=[]
def add(id,title,expected,method,basis='structure',source=A,section='',values=None,links=None):
    findings.append(dict(id=id,title=title,expected=expected,method=method,basis=basis,source=source,section=section,values=values,links=links or []))
def simple(n,title,expected,method,basis='structure',values=None,links=None):
    add(f'SF-{n:02}',title,expected,method,basis,section=f'The Simple Facts · {n}',values=values,links=links)
simple(1,'Letters of the Basmalah','19 letters (3 + 4 + 6 + 6)','Count base letters in the displayed Arabic phrase; exclude spaces and diacritics.','displayed',{'letters':19},['sura-001.html'])
simple(2,'Number of suras','114 = 19 × 6','Count suras in the index and confirm published verse sequences.',values={'suras':114})
simple(3,'Total verses including unnumbered Basmalahs','6,234 + 112 = 6,346; digit sum 19','Count numbered verses and unnumbered opening Basmalahs from all pages.',values={'numbered':6234,'openings':112,'total':6346,'digitSum':19})
simple(4,'Occurrences of the Basmalah','114; absent in 9, twice in 27','Count the translated phrase in verse rows, including 1:1 and 27:30.',values={'occurrences':114,'sura9':0,'sura27':2},links=['sura-009.html','sura-027.html'])
simple(5,'Suras from the missing to the extra Basmalah','19','Count suras 9–27 inclusively.',values={'suras':19})
simple(6,'Sum of sura numbers 9–27','342 = 19 × 18','Add the inclusive sura numbers.',values={'sum':342})
simple(7,'Words between the two Basmalahs in Sura 27','342 Arabic words','Requires the Arabic textual boundary and token-counting convention.','arabic',links=['sura-027.html'])
simple(8,'First revelation, 96:1–5: words','19 Arabic words','Requires verified Arabic text and token-counting rules.','arabic',links=['sura-096.html'])
simple(9,'First revelation, 96:1–5: letters','76 Arabic letters','Requires verified Arabic text and letter-counting rules.','arabic',links=['sura-096.html'])
simple(10,'Number of verses in Sura 96','19','Count numbered verse rows in Sura 96.',values={'verses':19},links=['sura-096.html'])
simple(11,'Position of Sura 96 from the end','19th','Count suras 96–114 inclusive.',values={'position':19})
simple(12,'Letters in Sura 96','304 Arabic letters','Requires verified Arabic text and letter-counting rules.','arabic',links=['sura-096.html'])
simple(13,'Last revelation, Sura 110: words','19 Arabic words','Requires verified Arabic text and word-counting rules.','arabic',links=['sura-110.html'])
simple(14,'First verse of Sura 110: letters','19 Arabic letters','Requires verified Arabic text and letter-counting rules.','arabic',links=['sura-110.html'])
simple(15,'Quranic initials: letters, sets and suras','14 + 14 + 29 = 57','Detect AEV initial prefixes; reproduce 14 sets and 29 suras. The 14 distinct Arabic letters are a documented input, not independently counted.','partial',{'sets':14,'suras':29,'documentedArabicLetters':14,'sum':57})
simple(16,'Sum of initialed sura numbers plus sets','822 + 14 = 836','Detect initialed suras and sets from AEV prefixes.',values={'suraSum':822,'sets':14,'sum':836})
simple(17,'Uninitialed suras between 2 and 68','38','Count uninitialed suras in the inclusive interval.',values={'suras':38})
simple(18,'Alternating initialed/uninitialed runs','19','Count contiguous runs of the two categories from 2 through 68.',values={'runs':19})
simple(19,'Different numbers mentioned in the Quran','30 numbers; sum 162,146','Recalculate the list printed in Appendix 1; identifying all number words in Arabic remains pending.','documented',{'count':30,'sum':162146})
add('GOD-01','Occurrences of GOD','2,698 = 19 × 142','Count case-sensitive whole-word GOD in numbered AEV verses, joining continuation rows. Exclude headings, footnotes and unnumbered openings. English marker only; independent Arabic Allah count pending.','marker',section='Opening observations',values={'occurrences':2698})
add('GOD-02','Sum of verse numbers containing GOD','118,123 = 19 × 6,217','Sum each numbered verse label once when its grouped AEV verse contains uppercase GOD; repeat occurrences within a verse do not repeat the verse label.','marker',section='Opening observations',values={'sum':118123})
add('Q-01','Sura 42 and Sura 50: sura number plus verse count','42 + 53 = 50 + 45 = 95','Count actual verse rows and add sura number. This does not count Arabic Q initials.','structure',section='The Initial Q (Qaaf)',values={'sura42':95,'sura50':95},links=['sura-042.html','sura-050.html'])
add('Q-02','Occurrences of Q in Suras 42 and 50','57 + 57 = 114','Requires verified Arabic text and orthographic counting rules.','arabic',section='The Initial Q (Qaaf)',links=['sura-042.html','sura-050.html'])
add('T25','Sura and verse number totals','6,555 + 6,234 + 333,410 = 346,199','Sum actual sura labels, numbered verse counts, and numbered verse labels.',section='Table 25',values={'suraSum':6555,'numbered':6234,'verseSum':333410,'total':346199})
add('T26','Totals for the 85 uninitialed suras','See Table 26','Review the original table image and compare its complete values before recording a check.','review',section='Table 26')
add('T27','Sura number, counts, labels and sums','759 digits; remainder 0','Concatenate each sura number, verse count, verse labels and their sum; add the resulting integers.',section='Table 27',values={'digits':759,'remainder':0})
add('T28','Verse counts and sums, left-justified','4,859,309,774; remainder 0','Concatenate verse count and verse-label sum for each sura, pad to common width on the right with zeroes, then add.',section='Table 28',values={'number':'4859309774','remainder':0})
add('T29','Verse labels and sums, left-justified','757 digits; remainder 0','Concatenate verse labels and their sum for each sura; pad to common width on the right with zeroes, then add.',section='Table 29',values={'digits':757,'remainder':0})
combos=[
(12692,'Verse count, then verse labels per sura.'),
(12696,'Verse labels, then verse count per sura; append total numbered verses.'),
(12930,'Verse labels, sura number, verse count per sura; append total numbered verses.'),
(12930,'Verse count, verse labels, sura number per sura; append total numbered verses.'),
(12836,'Verse labels, then sum of labels per sura.'),
(12836,'Sum of labels, then verse labels per sura.'),
(12836,'Verse labels, then sum of labels per sura, in reverse sura order.'),
(474,'Total verse-label sum, total numbered verses, sura count; then sura number and verse count per sura.'),
(474,'Same prefix as eighth number; then verse count and sura number per sura.'),
(377,'Sum of verse labels per sura; append grand sum of verse labels.'),
(612,'Sura count, total numbered verses; then sura number and sum of verse labels per sura.'),
(12712,'Sura count, total numbered verses, grand sum; then sura number and verse labels per sura.'),
(235,'Total numbered verses; verse count per sura; total numbered verses.'),
(12479,'Total numbered verses, sura count; all verse labels; total numbered verses, sura count.'),
(12774,'Verse labels, then sura number plus verse count per sura.')]
for i,(length,method) in enumerate(combos,1):
    add(f'NC-{i:02}',f'Numerical combination {i}',f'{length:,} digits; remainder 0'+(' (digit length derived from the method)' if i==2 else ''),method+' Concatenate decimal representations without separators and divide by 19.',section=f'Superhuman Numerical Combinations · {i}',values={'digits':length,'remainder':0})
add('KEY','The Key: Sura 1 footnote calculations','Four integers divisible by 19; combined integer has 38 digits','Read the seven documented footnote rows and construct the four integers. Letter counts and gematrical values are documented inputs, not recounted Arabic values.','documented','sura-001.html','Footnote 1:1–7',{'count':4,'remainder':0,'combinedDigits':38})
# Inventory source tables and mathematical footnote candidates; not an exhaustive semantic enumeration.
sources=[]; queue=[]
for path in sorted([*ROOT.glob('appendix-???.html'),*ROOT.glob('sura-???.html')]):
    doc=html.parse(str(path))
    title=clean(doc.xpath('string(//title)'))
    sources.append({'path':path.name,'title':title,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
    if path.name.startswith('appendix-'):
        n=int(path.stem[-3:])
        for i,cap in enumerate(doc.xpath('//figcaption'),1):
            queue.append({'id':f'A{n:02}-T{i:02}','kind':'Appendix table','source':path.name,'title':clean(cap.text_content()),'locator':f'Caption {i}','priority':n in [1,2,24,29,38]})
        if n in [1,2,24,29,38]:
            queue.append({'id':f'A{n:02}-P','kind':'Priority appendix','source':path.name,'title':title,'locator':'Full appendix','priority':True})
            for i,heading in enumerate(doc.xpath('//h2|//h3'),1):
                queue.append({'id':f'A{n:02}-H{i:02}','kind':'Appendix section','source':path.name,'title':clean(heading.text_content()),'locator':f'Heading {i}','priority':True})
    else:
        n=int(path.stem[-3:])
        for i,block in enumerate(doc.xpath('//div[contains(concat(" ",normalize-space(@class)," ")," fn-block ")]'),1):
            s=clean(block.text_content())
            if re.search(r'\b(?:mathematical|gematrical|19-based|multiples? of 19|divisib\w* by 19|19\s*[x×]\s*\d+|code (?:of )?19)\b',s,re.I):
                m=re.match(r'\*+\s*(\d+:\d+(?:-\d+)?)',s)
                queue.append({'id':f'S{n:03}-F{i:02}','kind':'Quran footnote candidate','source':path.name,'title':(f'Footnote {m.group(1)}' if m else f'Footnote block {i}'),'locator':f'Footnote block {i}','priority':True})
data={'schemaVersion':1,'sourceRevision':'d56f07fd322f00ad05c03f5fe00240b0d7ef5ac4','scope':'Verification only: curated documented AEV findings from Appendix 1 and Sura 1; existing written source-review inventory (not exhaustive). No new numerical patterns or miracle claims.','findings':findings,'sources':sources,'queue':queue}
data['verificationPolicy']={'id': 'aev-documented-findings-only', 'mode': 'verification-only', 'authority': 'Mathematical findings documented by Rashad Khalifa in the Authorized English Version (AEV): appendices and Quran footnotes.', 'arabicCounting': 'Only when needed to reproduce a documented finding, using provenance-verified text and explicit documented counting conventions.', 'prohibited': ['Exploratory pattern searches', 'Arbitrary numerical inputs or combinations', 'New miracle claims', 'AI-generated interpretations of the mathematical code', 'Changing data or counting rules to force a match'], 'sourceReview': 'Inventory existing written AEV documentation only; no exploratory mathematical analysis.', 'failureHandling': 'Retain and disclose differences and pending findings; never modify source or method to force a match.'}
(ROOT/'verification-register-data.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print('Findings:',len(findings),'calculable:',sum(f['values'] is not None for f in findings),'sources:',len(sources),'queue:',len(queue))
