"""Run from a complete repository checkout: python audit/code19-verification/test_verification.py
Requires Python lxml and Node.js (BigInt). No network access or generated fixtures committed.
Reads the existing HTML into minimal DOM test doubles and exercises the production engine.
"""
from pathlib import Path
import json, subprocess
from lxml import html

ROOT = Path(__file__).resolve().parents[2]
def rows(table):
    return [{
        'cells': [c.text_content() for c in row.xpath('./td')],
        'href': next(iter(row.xpath('.//a/@href')), None)
    } for row in table.xpath('.//tr')]
data={}
for name in ['quran-chapters.html']+[f'sura-{n:03}.html' for n in range(1,115)]:
    doc=html.parse(str(ROOT/name))
    data[name]={
        'rows': [entry for table in doc.xpath('//table') for entry in rows(table)],
        'verses': [v.text_content() for v in doc.xpath('//div[contains(concat(" ",normalize-space(@class)," ")," verse ")]')],
        'footnotes': [rows(t) for t in doc.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," fn-block ")]//table')]
    }
doc=html.parse(str(ROOT/'verification.html'))
data['displayed_phrase']=doc.xpath('string(//*[@id="basmalah-phrase"])')
subprocess.run(['node',str(Path(__file__).with_name('test_verification.cjs'))],
               input=json.dumps(data, ensure_ascii=False),text=True,check=True)
