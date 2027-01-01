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
simple(3,'Total verses including unnumbered Basmalahs','6,234 + 112 = 6,346; digit sum 19','Count numbered verses and unnumbered opening Basmalahs from all pages. Also documented in Appendix 29, item 6.',values={'numbered':6234,'openings':112,'total':6346,'digitSum':19},links=['appendix-029.html'])
simple(4,'Occurrences of the Basmalah','114; absent in 9, twice in 27','Count the translated phrase in verse rows, including 1:1 and 27:30.',values={'occurrences':114,'sura9':0,'sura27':2},links=['sura-009.html','sura-027.html','appendix-029.html'])
simple(5,'Suras from the missing to the extra Basmalah','19','Count suras 9–27 inclusively. Also documented in Appendix 29, item 2.',values={'suras':19},links=['appendix-029.html'])
simple(6,'Sum of sura numbers 9–27','342 = 19 × 18','Add the inclusive sura numbers. Also documented in Appendix 29, item 3.',values={'sum':342},links=['appendix-029.html'])
simple(7,'Words between the two Basmalahs in Sura 27','342 Arabic words','Requires the Arabic textual boundary and token-counting convention.','arabic',links=['sura-027.html','appendix-029.html'])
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
add('T26','Totals for the 85 uninitialed suras','5,733 + 3,491 + 146,842 = 156,066','Select uninitialed suras by the published AEV prefixes; sum the sura labels, counts and verse labels. Compare with the original Table 26 image.',section='Table 26',values={'suras':85,'suraSum':5733,'numbered':3491,'verseSum':146842,'total':156066},links=['assets/appendix-001/table-26.png'])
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
# Additional documented AEV calculations. Sources are fixed; no exploratory combinations.
add('T08','Gematrical values and first suras of 14 initials','693 + 295 = 988; 693 + 29 = 722','Read the fourteen rows of Table 8 and total their documented gematrical values and first-sura labels. The gematrical values are published inputs; 29 initialed suras are read from the AEV.','documented',section='Table 8',values={'letters':14,'gematricalSum':693,'firstSuraSum':295,'sum':988,'plusSuras':722})
add('T09','Distribution of the Quranic initials','79 + 1,954 = 2,033','Read the counts and sura lists in Table 9 and independently sum each row. Count the two Noons as documented. This checks the published inputs, not full Arabic letter counts.','documented',section='Table 9',values={'initials':79,'suraSum':1954,'total':2033,'matchingRows':14})
add('T11','Parameters of the fourteen initials','43,423 + 295 + 514 = 44,232 = 19 × 2,328','Add the sura labels, verse labels and published frequencies in Table 11, plus first- and last-sura labels. Frequencies are documented inputs. Table 11 (printed AEV p. 386) gives 2,328; the preceding prose (p. 385) gives 2,348, a source-text conflict separately registered as T11-PROSE.','documented',section='Table 11',values={'parameterSum':43423,'firstSuraSum':295,'lastSuraSum':514,'total':44232,'quotient':2328,'remainder':0})
add('T11-PROSE','Source-text discrepancy: Table 11 quotient','Preceding prose (printed p. 385): 44,232 = 19 × 2,348','Compare the quotient printed in the preceding paragraph with exact division of the table’s recalculated total. Table 11 (printed p. 386) correctly states 2,328. Both readings were confirmed in the supplied AEV PDF, PDF pages 408–409; the table total matches. Preserve both readings unchanged.','documented',section='Prose introducing Table 11',values={'quotient':2348})
add('T12','Initialed suras, initials and initialed verses','822 + 79 + 30 = 931','Read the AEV initial prefixes; count initial labels and verses containing them. Use the documented convention of two Noons for the spelled-out NuN in 68:1. This is not an Arabic corpus count.',section='Table 12',values={'suraSum':822,'initials':79,'initialedVerses':30,'total':931},links=['assets/appendix-001/table-12.png'])
add('T13','Products of sura numbers and initial counts','2,022 + 30 = 2,052','Multiply each initialed sura label by its initial count as defined in Table 12, add all products, and add the number of initialed verses.',section='Table 13',values={'productSum':2022,'initialedVerses':30,'total':2052},links=['assets/appendix-001/table-13.png'])
add('T14','Numbered verses, initialed verses and gematrical values','822 + 2,743 + 30 + 3,435 = 7,030','Read actual AEV sura/verse labels and the declared number of initialed verses; use the corresponding gematrical values printed in Table 14. Compare each row with Table 14.','partial',section='Table 14',values={'suraSum':822,'numbered':2743,'initialedVerses':30,'gematricalSum':3435,'total':7030,'matchingRows':29})
add('T15','Products of sura numbers and numbered-verse counts','60,071 + 30 + 3,435 = 63,536','Follow Table 15: multiply sura number by numbered verse count for each initialed sura; add initialed verses and the documented gematrical values from Table 14.','partial',section='Table 15',values={'productSum':60071,'initialedVerses':30,'gematricalSum':3435,'total':63536})
add('T16','Totals for the 29 initialed suras','822 + 2,743 + 186,568 = 190,133','Select initialed suras using published AEV prefixes; sum sura labels, numbered verse counts and verse labels. Compare with the original image.',section='Table 16',values={'suras':29,'suraSum':822,'numbered':2743,'verseSum':186568,'total':190133},links=['assets/appendix-001/table-16.png'])
add('T17','Successive sums of sura labels','Initialed: 15,675; uninitialed: 237,785','For every sura, sum labels 1 through that sura. Add these successive sums separately for initialed and uninitialed suras.',section='Table 17',values={'initialed':15675,'uninitialed':237785},links=['assets/appendix-001/table-17.png'])
add('I-01','Numbered verses between the first and last initials','5,263 = 19 × 277','Count numbered verses from 2:1 to 68:1 inclusively, using the actual AEV verse labels.',section='NuN (Noon)',values={'verses':5263},links=['sura-002.html','sura-068.html'])
add('GOD-03','GOD markers within and outside the initial boundaries','2,641 within; 57 outside','Count uppercase whole-word GOD in numbered AEV verses from 2:1 through 68:1, and separately outside that interval. This is the English marker, not an independent Arabic Allah count.','marker',section='NuN (Noon); The Word “God”',values={'inside':2641,'outside':57})
add('T18','Sura and verse labels outside the initial boundaries','1,798 + 634 = 2,432; 57 occurrences','Outside 2:1–68:1, count uppercase GOD markers; add each matching sura label and each matching verse label once. Compare with Table 18.','marker',section='Table 18',values={'suraSum':1798,'verseSum':634,'total':2432,'occurrences':57},links=['assets/appendix-001/table-18.png'])
add('T19','First and last GOD-marked verses in each matching sura','85 suras; 3,910 + 4,260 = 8,170','Identify suras with uppercase GOD markers in numbered AEV verses. Add the sura labels and count the inclusive first-to-last verse span for each. This is an English-marker check.','marker',section='Table 19',values={'suras':85,'suraSum':3910,'inclusiveSpan':4260,'total':8170})
def b29(n,title,expected,method,basis='structure',values=None,links=None,section=None):
    add(f'B29-{n:02}',title,expected,method,basis,'appendix-029.html',section or f'Item {n}',values,links)
b29(4,'Sura and verse of the extra Basmalah','27 + 30 = 57','Verify the embedded translated Basmalah at 27:30, then add its sura and verse labels.',values={'sura':27,'verse':30,'sum':57},links=['sura-027.html'])
b29(5,'The extra Basmalah and nineteen: verse 30','27:30 and 74:30','Locate the embedded translated Basmalah at 27:30 and the AEV wording of 74:30 (“Over it is nineteen”). This reproduces the documented location observation, not a new numerical claim.',values={'extraBasmalahAt30':True,'nineteenAt30':True},links=['sura-027.html','sura-074.html'])
b29(7,'Verses containing GOD before the extra Basmalah','513 = 19 × 27','Count numbered AEV verses with the uppercase whole-word marker GOD from 9:1 through 27:29. Compare each sura count with Appendix 29, Table 1. The original Arabic Allah count remains unverified.','marker',{'matchingVerses':513,'matchingRows':19},section='Item 7, Table 1')
b29(8,'Verse count and verse-label sum before the extra Basmalah','1,951 + 117,673 = 119,624','Count numbered verses and sum their verse labels from 9:1 through 27:29, as explicitly listed in Table 2. Compare every sura row.',values={'numbered':1951,'verseSum':117673,'total':119624,'matchingRows':19},section='Item 8, Table 2')
b29(9,'Verse labels whose digits sum to 10','1,951 + 177 = 2,128','In the documented interval 9:1–27:29, count labels whose decimal digits add to 10. Add the count to the total numbered verses. Compare the published Table 3 rows.',values={'numbered':1951,'matchingVerses':177,'total':2128,'matchingRows':19},section='Item 9, Table 3')
b29(10,'Odd sura labels and odd verse counts','7 suras; digit sums 45 + 69 = 114','Within 9:1–27:29, select only the odd-numbered suras with odd verse counts. Add the decimal digit sums of the sura labels and verse counts; compare with Table 4.',values={'suras':7,'suraDigitSum':45,'verseDigitSum':69,'total':114,'matchingRows':7},section='Item 10, Table 4')
b29(11,'Concatenate the documented seven odd-sura pairs','30 digits; remainder 0','Concatenate the sura number and interval verse count of each of the seven Table 4 suras in order. Divide by 19.',values={'digits':30,'remainder':0},section='Item 11, Figure 1')
b29(12,'Sura labels and last digits of verse labels','1,988 digits; remainder 0','From 9:1 through 27:29, write each sura label followed by the last digit of each numbered verse label in that sura. Concatenate in Quran order and divide by 19.',values={'digits':1988,'remainder':0},section='Item 12, Figure 2')

# Appendix 2 and 24: fixed, explicitly documented calculations only.
def a2(n,title,expected,method,values,basis='structure'):
    add(f'A02-{n:02}',title,expected,method,basis,'appendix-002.html',f'The Proof · Item {n}',values)
a2(7,'Gematrical inputs plus the range before 2:186','1,425 = 19 × 75','Table 2 explicitly lists 185 verses of Sura 2: read 1:1–2:185 inclusively and sum sura labels; add the documented inputs 505 and 725. The Arabic name values and occurrence boundary are supplied by the AEV, not independently counted.',{'total':1425},'partial')
a2(8,'Sum of verse labels before 2:186','17,233 = 19 × 907','Sum actual numbered verse labels from 1:1 through 2:185, as Table 2 explicitly specifies.',{'verseSum':17233})
a2(18,'Sura labels and verse count through 3:81','380 = 19 × 20','Add sura labels and inclusive numbered verse count from 1:1 to 3:81.',{'total':380})
a2(23,'Sura 36 and the documented name values','1,349 = 19 × 71','Read the count of numbered verses in Sura 36, add sura label 36 and the documented gematrical inputs 505 and 725.',{'total':1349},'partial')
a2(26,'Numbered verses before 36:3','3,705 = 19 × 195','Count numbered verses from 1:1 through 36:2: Table 7 explicitly lists two verses of Sura 36, excluding 36:3.',{'numbered':3705})
a2(27,'Sum of verse labels before 36:3','257,925 = 19 × 13,575','Sum numbered verse labels from 1:1 through 36:2, as Table 7 explicitly specifies.',{'verseSum':257925})
a2(29,'Verse labels, sura count and sura labels in 2:186–36:3','241,395 = 19 × 12,705','Sum actual verse labels, number of distinct suras and their labels in the inclusive documented interval.',{'total':241395})
a2(30,'Sura count and label sum in 2:186–36:3','35 suras; 665 = 19 × 35','Count distinct suras in the documented interval and add their labels.',{'suras':35,'suraSum':665})
a2(33,'Sura labels and verse count through 5:19','703 = 19 × 37','Add sura labels and inclusive numbered verse count from 1:1 to 5:19.',{'total':703})
a2(36,'Sura labels and verse count through 44:13','5,415 = 19 × 19 × 15','Add sura labels and inclusive numbered verse count from 1:1 through 44:13.',{'total':5415})
a2(39,'Numbered verses through 72:27','5,472 = 19 × 72 × 4','Count numbered verses from 1:1 through 72:27. This entry does not independently identify Arabic root occurrences.',{'numbered':5472})
def a24(n,title,expected,method,values,basis='structure'):
    add(f'A24-{n:02}',title,expected,method+' Result applies to the published AEV edition; it is not an independent historical or manuscript authentication.',basis,'appendix-024.html',f'The Physical Evidence · Item {n}',values)
a24(3,'GOD markers through Sura 9','1,273 = 19 × 67','Count whole-word uppercase GOD in numbered AEV verses from 1:1 to the end of Sura 9; not an Arabic Allah recount.',{'occurrences':1273},'marker')
a24(15,'Uninitialed suras through Sura 9','703 = 19 × 37','Add the sura labels and actual numbered verse counts in uninitialed suras 1–9.',{'total':703})
a24(18,'Sura labels, verse counts and verse labels from 9:1 to 74:30','207,670 = 19 × 10,930','Add the three quantities in the specified inclusive range using numbered AEV rows.',{'total':207670})
a24(25,'Digit sums of sura labels and verse counts','975 + 906 = 1,881','For every sura, add decimal digits of its label and of its actual verse count; total these sums separately.',{'suraDigitSum':975,'verseDigitSum':906,'total':1881})
a24(26,'Products of sura-label and verse-count digit sums','7,771 = 19 × 409','Multiply the two individual digit sums for each sura, then add the products.',{'total':7771})
a24(27,'Digit sums for odd-numbered suras','513 + 437 = 950','Select odd-numbered suras and total the decimal-digit sums of their labels and verse counts.',{'suraDigitSum':513,'verseDigitSum':437,'total':950})
a24(28,'Suras with at most 127 numbered verses','105 suras; 10,963 = 19 × 577','Select suras with numbered verse counts of 127 or less; add sura labels and numbered verse counts.',{'suras':105,'total':10963})
a24(29,'Odd sura labels with odd numbered-verse counts','27 suras; 2,774 = 19 × 146','Select odd-numbered suras with odd numbered-verse counts; add labels and counts.',{'suras':27,'total':2774})
a24(33,'Verse counts containing digits 1 and 2','1,159 = 19 × 61','Select suras whose decimal verse count contains both 1 and 2; add labels and counts.',{'total':1159})
a24(34,'Single-digit suras with verse counts containing 1 and 2','2 suras; 247 = 19 × 13','Restrict the documented preceding selection to single-digit sura labels; sum their numbered verse counts.',{'suras':2,'numbered':247})
a24(35,'Verse counts beginning with digit 1','30 suras; 126,122 = 19 × 6,638','Select suras whose verse count begins with 1; sum actual numbered verse labels in those suras.',{'suras':30,'verseSum':126122})
a24(36,'Sura and verse-count digit sums totaling 19','10 suras; 1,216 = 19 × 64','Select suras whose label digit sum plus verse-count digit sum equals 19; add their actual labels and verse counts.',{'suras':10,'total':1216})
a24(37,'Sura-label digit sum 9 and verse-count digit sum 10','247 = 19 × 13','Select suras satisfying the two explicitly stated decimal-digit sums and add their numbered verse counts.',{'numbered':247})
a24(40,'Odd suras with verse counts ending in 9','646 = 19 × 34','Select odd-numbered suras whose numbered verse count ends in 9; add labels and counts.',{'total':646})
a24(41,'Suras with verse counts ending in 7','7 suras; 798 = 19 × 42','Select suras whose numbered verse count ends in 7; add labels and counts.',{'suras':7,'total':798})
# Cross-reference previously registered overlapping Appendix 24 observations.
for f in findings:
    img={ 'A02-07':2,'A02-08':2,'A02-26':7,'A02-27':7,'A02-29':8,'A02-30':8 }.get(f['id'])
    if img: f['links'].append(f'assets/appendix-002/table-{img:02}.png')
    if f['id'] in ['GOD-01','GOD-02','GOD-03','B29-07','SF-03','T25','T26']: f['links'].append('appendix-024.html')

# Further explicitly documented Appendix 2 items (source tables, not new Arabic counts).
a2(4,'Selected documented Rashad and Khalifa references','171 = 19 × 9','Add the explicitly listed sura and verse labels, counting Sura 40 once for 40:29 and 40:38.',{'total':171},'documented')
a2(5,'Rashada and Khalifa reference-label sums','1,463 = 19 × 77','Transcribe Appendix 2 Table 1 occurrence-reference groups; sum each sura label once (including the shared Sura 2 only once) and all listed verse labels. This does not independently identify Arabic occurrences.',{'total':1463},'documented')
a2(6,'Separate Rashada and Khalifa reference-label sums','1,369 and 94','Follow Table 1, where 2 is already counted in the Rashada column and omitted as a repeat from the Khalifa sura-label sum. Use published references, not an Arabic corpus recount.',{'rashad':1369,'khalifa':94},'documented')
a2(9,'Initialed sura labels and published name values','822 + 1,230 = 2,052','Identify initialed suras from AEV prefixes and add their labels to the two published gematrical inputs 505 and 725.',{'total':2052},'partial')
a2(10,'Verse counts in the published Rashada sura list','224 + 1,144 = 1,368','Read the nine suras from Table 3; count their numbered AEV verses and add the sura labels. The selection is documented input.',{'suraSum':224,'numbered':1144,'total':1368},'partial')
a2(11,'Documented 11,087-digit construction','11,087 digits; remainder 0','As Item 11 explicitly specifies, start with Sura 2 and its 100 verses (187–286); for each sura concatenate its label, the included verse count, and the included numbered verse labels, ending at 72:21 inclusive.',{'digits':11087,'remainder':0})
a2(12,'Sura labels and counts from 2:187 to 38:26','740 + 3,801 = 4,541','Table 4 explicitly excludes 2:186 and includes 38:26. Add the sura labels and count the numbered verses within the specified interval.',{'suraSum':740,'numbered':3801,'total':4541})
a2(13,'Documented name values and occurrence-reference construction','Remainder 0','Concatenate 505 and 725, then the grouped Table 1 Rashada sura and verse labels before 38:26, ending with 38 and 26. Arabic word occurrences are documented inputs. The reconstructed number using the grouped Table 1 references gives remainder 4, not 0; the printed construction is abbreviated. Table 1 and the abbreviated construction were confirmed against the supplied AEV PDF, printed pp. 407 and 409 (PDF pp. 430 and 432). Retain this unresolved difference without changing the listed inputs.',{'remainder':0},'documented')
a2(14,'Three published name values','855 = 19 × 45','Sum the published letter values for Abraham, Muhammad and Rashad (Table 5). This is documented-input arithmetic.',{'total':855},'documented')
a2(15,'Five published name values','1,235 = 19 × 65','Transcribe and add the individual published letter values for the five names in Table 5.',{'total':1235},'documented')
a2(16,'Published name values and verse 81','1,311 = 19 × 69','Add documented values 505 and 725 and the verse label 81. Item 17 repeats this calculation; see footnote 3:81.',{'total':1311},'documented')
a2(21,'Position of Sura 36 among initialed suras','19th','Order the AEV initialed suras by their actual labels and find the position of Sura 36.',{'position':19})
a2(22,'Published phrase and name values with 36:3','1,881 = 19 × 99','Add the published phrase value 612, documented name values 505 and 725 and labels 36 and 3.',{'total':1881},'documented')
a2(24,'Numbered verses from 3:81 to the start of Sura 36','3,330 + 1,230 = 4,560','Include 3:81 and all succeeding verses through the end of Sura 35 (before the beginning of Sura 36); add documented name value 1,230.',{'numbered':3330,'total':4560},'partial')
a2(25,'Numbered verses from 3:81 through 36:3','3,333 + 505 = 3,838','Count the numbered verses in the inclusive interval and add documented name value 505.',{'numbered':3333,'total':3838},'partial')
a2(28,'Sura labels 1–36 and published gematrical values','666 + 505 + 725 + 612 = 2,508','Add sura labels 1–36 and the three documented values.',{'suraSum':666,'total':2508},'partial')
a2(32,'Published name values with 5:19','1,254 = 19 × 66','Add the documented name value 1,230 and labels 5 and 19. Also documented in footnote 5:19.',{'total':1254},'documented')
a2(34,'Published name values with 98:2','1,330 = 19 × 70','Add documented values 505 and 725 and labels 98 and 2. Also documented in footnote 98:1–2.',{'total':1330},'documented')
a2(37,'Labels of 44:13','57 = 19 × 3','Add the sura and verse labels 44 and 13. Also documented in footnote 44:13.',{'total':57},'structure')
add('A02-39B','Published Rashada references in Sura 72 and name value','1,349 = 19 × 71','Add documented name value 1,230, Sura 72 and the four published occurrence verse labels 2, 10, 14 and 21. This is not an independent Arabic root count.','documented','appendix-002.html','Item 39, second calculation',{'total':1349},['assets/appendix-002/table-01.png'])
a2(40,'Published gematrical values of the phrase in 72:27','1,919 = 19 × 101','Add the sixteen individual values printed in Table 11, without reconstructing Arabic spelling or independently counting the Arabic text.',{'total':1919},'documented')
for n,title,expected in [(3,'Occurrences of the Rashada root','19 occurrences'),(19,'Gematrical value of 3:81','13,148'),(20,'Gematrical value of the phrase in 3:81','836'),(35,'Occurrences of Bayyinah','19 occurrences')]:
    add(f'A02-{n:02}',title,expected,'Requires an appropriate Arabic reference and the documented orthographic or word-root convention. Do not infer Arabic counts from English equivalents.','arabic','appendix-002.html',f'Item {n}')

# Appendix 24, continuation. The documented AEV edition is the sole structural input.
a24(5,'GOD-marked verses in uninitialed suras','57 suras; 1,045 matching verses','Select the uninitialed suras containing uppercase whole-word GOD and count the numbered verses containing that marker, not Arabic occurrences.',{'suras':57,'matchingVerses':1045},'marker')
a24(16,'Uninitialed sura totals from Sura 9 to the end','116,090 = 19 × 6,110','Read Table 6; sum the labels, numbered verse counts and verse-label sums of the selected suras.',{'total':116090})
a24(19,'Verse labels with decimal digits summing to 10 before 27:30','2,470 = 19 × 130','As shown in Table 8, add the sura labels, actual verse counts, and counts of verse labels whose digits sum to 10 in 9:1–27:29.',{'total':2470})
a24(20,'Sura numbers and verse totals ending in digit 9','748 + 627 + 22,280 = 23,655','Select the suras whose numbered-verse count ends in 9, as the Table 23 rows specify, and sum the labels, counts and verse labels. Also discussed in Item 39.',{'suraSum':748,'numbered':627,'verseSum':22280,'total':23655})
a24(21,'Digit 1 in every numbered verse label','2,546 = 19 × 134','Count every occurrence of the decimal digit 1 in actual numbered verse labels (Table 11).',{'ones':2546})
a24(22,'Digit 1 in uninitialed sura verse labels','1,406 = 19 × 74','Count every occurrence of digit 1 in numbered verse labels of the uninitialed suras (Table 10).',{'ones':1406})
a24(23,'Digits 1, 2, 8 and 9 in numbered verse labels','2,546 + 3,382 = 5,928','Count occurrences of the four stated digits in all numbered verse labels; compare each total with the original Table 11 image.',{'twos':1641,'eights':908,'nines':833,'otherDigits':3382,'total':5928})
add('A24-24','Digits in the verse labels of uninitialed suras','27,075','The wording states total count of digits 1 through 9; confirm the exact operation against the original source before implementation. No alternative rule will be chosen merely because it yields the expected total.','review','appendix-024.html','Item 24')
a24(30,'Digit sums in suras with prime numbered-verse counts','137 + 129 = 266','Apply the literal written criterion (all suras with prime numbered-verse counts). The source list is narrower, so this check differs. The published list and wording were confirmed in the supplied AEV PDF (printed p. 452, PDF p. 475). The published list is separately checked in A24-30-LIST.',{'suraDigitSum':137,'verseDigitSum':129,'total':266})
add('A24-30-LIST','Prime-count suras: published list arithmetic','137 + 129 = 266','Use the exact 18 sura labels listed in Item 30, read their numbered verse counts, and sum the decimal digits. The broader literal criterion is checked separately; this match does not establish that the list includes all prime-count suras.','partial','appendix-024.html','Item 30, explicitly listed suras',{'suraDigitSum':137,'verseDigitSum':129,'total':266})
a24(31,'Three-digit verse counts divisible by three','71 + 765 = 836','Select three-digit numbered verse counts divisible by three; add the associated sura labels and counts (Table 16).',{'suras':6,'total':836})
a24(32,'Suras with at least 129 numbered verses','8 suras; 1,577 = 19 × 83','Select suras with the documented minimum of 129 actual verses and add their verse counts (Table 17).',{'suras':8,'numbered':1577})
a24(42,'Digit 7 in the final two verse labels of every sura','38 = 19 × 2','Count every digit 7 in the final two actual verse labels of all suras (Table 26).',{'sevens':38})
a24(46,'Digit sums of the last two verse labels','1,824 = 19 × 96','Add individual decimal digits of the last two numbered verse labels of every sura, as Table 30 specifies.',{'total':1824})
a24(47,'Last digits of three-digit verse counts','18 suras; 76 = 19 × 4','Select all three-digit verse counts and sum their final decimal digits.',{'suras':18,'total':76})
a24(48,'Last digits of odd three-digit verse counts','8 suras; 38 = 19 × 2','Select odd three-digit verse counts and sum the final digits (Table 31).',{'suras':8,'total':38})
a24(49,'Odd suras with odd three-digit verse counts','3 suras; 361 = 19 × 19','Select odd-numbered suras with odd three-digit verse counts; add the counts as shown in Table 32.',{'suras':3,'numbered':361})
a24(50,'Digit sums of the three verse counts in Table 32','19','From the same documented selection, sum the individual digits of the verse counts.',{'total':19})
a24(51,'Sura-label digit sums for the Table 32 selection','19','From the same documented selection, sum the individual digits of the sura labels.',{'total':19})
a24(52,'Odd suras with odd three-digit verse counts divisible by three','19','Select the stated four conditions and sum digits of both labels and verse counts.',{'total':19})
a24(53,'Documented odd-sura and prime-count selection','38 = 19 × 2','Select odd sura labels divisible by 9 (hence also 3), with prime verse counts ending in 7; add all digits of the labels and counts.',{'total':38})
a24(56,'Odd suras divisible by 3 with verse counts divisible by 3 ending in 9','114 = 19 × 6','Select odd sura labels divisible by 3 whose verse counts are divisible by 3 and end in 9; add sura labels and verse counts.',{'suras':1,'total':114})
a24(61,'Published phrase-reference verse labels before the extra Basmalah','323 = 19 × 17','Add the seven verse labels listed in Table 40. This reproduces the published reference arithmetic, not an independent Arabic phrase search.',{'total':323},'documented')
a24(63,'Sura 9 numbered-verse construction','Remainder 0','Concatenate sura label 9, actual numbered-verse count and all numbered verse labels in Sura 9; divide by 19.',{'remainder':0})
a24(64,'Odd-numbered verse final-digit construction','3,371 digits; remainder 0','For each sura, concatenate its numbered verse count and the last digit of each odd-numbered verse label; concatenate all suras in order.',{'digits':3371,'remainder':0})
a24(65,'Uninitialed sura verse-label construction','6,635 digits; remainder 0','Concatenate all numbered verse labels of the 85 uninitialed suras in Quran order, without sura labels or verse counts.',{'digits':6635,'remainder':0})
a24(66,'Documented name values and Sura 9 count construction','5,057,259,127; remainder 0','Concatenate documented values 505 and 725, sura label 9 and its actual numbered verse count.',{'number':'5057259127','remainder':0},'partial')
a24(67,'Numbered verses after 3:81 through 9:127','988 = 19 × 52','Table 41 lists 119 verses of Sura 3 (82–200), excluding 3:81. Count the remaining numbered verses through 9:127 inclusive.',{'numbered':988})
a24(68,'Sum of verse labels including 3:81 through 9:127','85,690 = 19 × 4,510','Table 41 explicitly gives 16,860 for Sura 3, the sum of labels 81–200; sum the labels from 3:81 through 9:127. The count in Item 67 excludes 3:81 (119 verses of Sura 3), whereas this table sum includes it. Both values were confirmed in the supplied AEV PDF, printed p. 463 (PDF p. 486). Both boundaries are disclosed.',{'verseSum':85690})
a24(69,'Cumulative GOD markers at 3:78','361 = 19 × 19','Count uppercase whole-word GOD on numbered AEV verse rows up to and including 3:78; also confirm a marker occurs in 3:78.',{'occurrences':361,'markerAt378':True},'marker')
a24(70,'GOD markers after 3:78 through 9:127 (Table 42)','912 = 19 × 48','Table 42 gives 132 markers for Sura 3. Reproduce that row by counting after 3:78, through 9:127. Including 3:78 yields 915 because the AEV has three uppercase GOD markers in that verse; report both readings. The table row and prose were confirmed in the supplied AEV PDF, printed p. 463 (PDF p. 486). Not an Arabic Allah recount.',{'occurrences':912},'marker')

# Appendix 38: explicitly separate arithmetic from validation of physical premises.
def a38(n,title,expected,method,values=None,basis='review'):
    add(f'A38-{n}',title,expected,method,basis,'appendix-038.html','Documented examples',values)
a38('01-P','Astronomical alignment cycle (source review)','AEV reports a 19-year cycle','The cited calendar reference and the exact astronomical definition of alignment require separate review. No independent physical verification is claimed.')
a38('02','Comet period example — arithmetic only','76 = 19 × 4','Divide the number 76 stated in Appendix 38 by 19. This checks arithmetic only; it does not establish that a comet has a constant orbital period.',{'quotient':4,'remainder':0},'documented')
a38('02-P','Comet period example (source review)','AEV uses 76 years','Review the underlying astronomical reference and variability of orbital periods separately. The arithmetic match is not independent evidence of the physical premise.')
a38('03','Bone-count example — arithmetic only','209 = 19 × 11','Divide the number 209 stated in Appendix 38 by 19. This is not validation of anatomical counts or an assertion about the number of bones in any person.',{'quotient':11,'remainder':0},'documented')
a38('03-P','Bone-count example (source review)','AEV uses 209','Review the cited or underlying anatomical counting convention and age/source definitions separately; no independent anatomical verification is claimed.')
a38('04','Pregnancy-duration example — arithmetic only','266 = 19 × 14; 38 = 19 × 2','Divide the two numbers printed in the AEV quotation from the cited textbook by 19. This calculation does not independently establish pregnancy duration or validate a medical claim.',{'dayQuotient':14,'dayRemainder':0,'weekQuotient':2,'weekRemainder':0},'documented')
a38('04-P','Pregnancy-duration example (source review)','AEV cites 266 days and 38 weeks','The precise edition and cited passage require separate review. Clinical estimates are not verified by checking divisibility. See also footnote 22:5.')
# Selected Quran footnotes not already separately implemented. Cross-link overlaps.
def foot(id,sura,ref,title,expected,method,values,basis='structure'):
    add(id,title,expected,method,basis,f'sura-{sura:03}.html',f'Footnote {ref}',values)
foot('F005-38',5,'5:38','Documented label relationships in 5:38, 12:31 and 12:50','43 = 43; difference 19','Add the stated sura and verse labels and subtract 31 from 50. This checks the numerical relationship, not an independent Arabic word comparison.',{'first':43,'second':43,'interval':19})
foot('F009-24',9,'9:24','Published name values and verse label 24','1,254 = 19 × 66','Add the two published gematrical values and verse label 24.',{'total':1254},'documented')
foot('F009-33A',9,'9:33','Documented name values and verse-reference construction','505725933619; remainder 0','Concatenate 505 and 725 then the labels 9, 33, 61 and 9. The Arabic identity of the two passages is not independently established.',{'number':'505725933619','remainder':0},'documented')
foot('F009-33B',9,'9:33','Verse count and verse-reference totals','3,902 + 9 + 33 + 61 + 9 + 1,230 = 5,244','Use the literal inclusive range 9:33–61:9 and add the stated labels and name value. The footnote states 3,902 verses, while the inclusive count is 3,903. The saved AEV PDF (printed p. 113, PDF p. 136) confirms the wording and number. The precise exclusion convention is not stated; retain the difference rather than select an endpoint to force the match.',{'numbered':3902,'total':5244},'partial')
foot('F009-33C',9,'9:33','Published letter count and gematrical inputs plus verse count','13,110 = 19 × 690','Add the four values printed in the footnote: 7,858, 120, 3,902 and 1,230. This is input arithmetic only; the inclusive range count differs as reported in F009-33B. Not an independent Arabic recount.',{'total':13110},'documented')
foot('F017-46',17,'17:46','Published references for the word alone','361 = 19 × 19','Add the sura labels once per sura and the verse labels listed in the footnote. The semantic and Arabic word-reference selection is supplied by the AEV.',{'total':361},'documented')
foot('F027-82',27,'27:82','Decimal digits of 27:82','19','Add the four digits of the published sura and verse labels.',{'total':19})
foot('F072-01',72,'72:1–28','Sura 72 verse count and published name values','532; 1,330; digit sum 19','Read the actual numbered verse count and apply the three explicitly documented calculations using name values 504 and 1,230.',{'first':532,'second':1330,'digitTotal':19},'partial')
foot('F081-19',81,'81:19','Published name values and 81:19','1,330 = 19 × 70','Add the given gematrical values and sura and verse labels.',{'total':1330},'documented')

# Image references and overlap links enable source navigation without duplicate checks.
image2={4:1,5:1,6:1,10:3,12:4,13:1,14:5,15:5,40:11}
for f in findings:
    id=f['id']
    if id.startswith('A02-') and id[4:].isdigit() and int(id[4:]) in image2:
        f['links'].append(f'assets/appendix-002/table-{image2[int(id[4:])]:02}.png')
    if id=='A02-13': f['links'].append('assets/appendix-002/box-432-digit-run-2.png')
    if id in ['A24-21','A24-23']: f['links'].append('assets/appendix-024/table-011.png')
    overlap={'A02-16':['sura-003.html'],'A02-21':['sura-036.html'],'A02-23':['sura-036.html'],'A02-32':['sura-005.html'],'A02-34':['sura-098.html'],'A02-37':['sura-044.html'],'A02-39':['sura-072.html'],'A02-40':['sura-072.html'],'NC-01':['appendix-024.html'],'A24-03':['sura-009.html'],'SF-04':['sura-027.html'],'A38-03':['sura-022.html'],'A38-04':['sura-022.html'],'A38-03-P':['sura-022.html'],'A38-04-P':['sura-022.html']}
    f['links'].extend(x for x in overlap.get(id,[]) if x not in f['links'])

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
data={'schemaVersion':1,'sourceRevision':'d56f07fd322f00ad05c03f5fe00240b0d7ef5ac4','scope':'Verification only: curated documented AEV findings from Appendices 1, 2, 24, 29 and 38 and selected Quran footnotes; existing written source-review inventory (not exhaustive). No new numerical patterns or miracle claims.','findings':findings,'sources':sources,'queue':queue}
data['verificationPolicy']={'id': 'aev-documented-findings-only', 'mode': 'verification-only', 'authority': 'Mathematical findings documented by Rashad Khalifa in the Authorized English Version (AEV): appendices and Quran footnotes.', 'arabicCounting': 'Only when needed to reproduce a documented finding, using provenance-verified text and explicit documented counting conventions.', 'prohibited': ['Exploratory pattern searches', 'Arbitrary numerical inputs or combinations', 'New miracle claims', 'AI-generated interpretations of the mathematical code', 'Changing data or counting rules to force a match'], 'sourceReview': 'Inventory existing written AEV documentation only; no exploratory mathematical analysis.', 'failureHandling': 'Retain and disclose differences and pending findings; never modify source or method to force a match.'}
data['evidenceAssets']=[{'path':f'assets/appendix-001/table-{i:02}.png','sha256':hashlib.sha256((ROOT/f'assets/appendix-001/table-{i:02}.png').read_bytes()).hexdigest()} for i in [12,13,16,17,18,26]]
data['evidenceAssets'] += [{'path':f'assets/appendix-002/table-{i:02}.png','sha256':hashlib.sha256((ROOT/f'assets/appendix-002/table-{i:02}.png').read_bytes()).hexdigest()} for i in [2,7,8]]
data['evidenceAssets'] += [{'path':f'assets/appendix-002/table-{i:02}.png','sha256':hashlib.sha256((ROOT/f'assets/appendix-002/table-{i:02}.png').read_bytes()).hexdigest()} for i in [1,3,4,5,11]]
data['evidenceAssets'] += [{'path':'assets/appendix-024/table-011.png','sha256':hashlib.sha256((ROOT/'assets/appendix-024/table-011.png').read_bytes()).hexdigest()}]
data['evidenceAssets'] += [{'path':'assets/appendix-002/box-432-digit-run-2.png','sha256':hashlib.sha256((ROOT/'assets/appendix-002/box-432-digit-run-2.png').read_bytes()).hexdigest()}]
(ROOT/'verification-register-data.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print('Findings:',len(findings),'calculable:',sum(f['values'] is not None for f in findings),'sources:',len(sources),'queue:',len(queue))
