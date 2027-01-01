"""Run in full checkout: python audit/code19-register/test_register.py."""
from pathlib import Path
import json, subprocess, hashlib
from lxml import html
ROOT=Path(__file__).resolve().parents[2]
catalog=json.loads((ROOT/'verification-register-data.json').read_text())
for source in catalog['sources']:
    assert hashlib.sha256((ROOT/source['path']).read_bytes()).hexdigest()==source['sha256'], source['path']
data={}
for name in ['quran-chapters.html']+[f'sura-{n:03}.html' for n in range(1,115)]:
    doc=html.parse(str(ROOT/name))
    data[name]={'rows':[{'cells':[c.text_content() for c in r.xpath('./td')], 'href':next(iter(r.xpath('.//a/@href')),None)} for r in doc.xpath('//table//tr')],
      'verses':[v.text_content() for v in doc.xpath('//div[contains(concat(" ",normalize-space(@class)," ")," verse ")]')],
      'footnotes':[[{'cells':[c.text_content() for c in r.xpath('./td')]} for r in t.xpath('.//tr')] for t in doc.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," fn-block ")]//table')]}
subprocess.run(['node',str(Path(__file__).with_name('test_register.cjs'))],input=json.dumps(data,ensure_ascii=False),text=True,check=True)
