"""Checks the explicit public verification-only boundary."""
from pathlib import Path
import json, re
from lxml import html
root=Path(__file__).resolve().parents[2]
pages=[root/'verification.html',root/'verification-register.html']
for page in pages:
    doc=html.parse(str(page))
    assert not doc.xpath('//textarea|//input[not(@type="search")]|//form'), page
    for node in doc.xpath('//input'):
        assert node.get('id') in {'register-search','queue-search'}, node.get('id')
    assert 'verification' in doc.xpath('string(//main)').lower()
for page in pages:
    assert 'documented' in page.read_text()
    assert 'new numerical' in page.read_text() or 'new miracle' in page.read_text()
js=(root/'verification.js').read_text()
assert not re.search(r"el\('(number-input|sample|calculate|calculator|calculator-output)'\)",js)
catalog=json.loads((root/'verification-register-data.json').read_text())
assert catalog['verificationPolicy']['mode']=='verification-only'
for finding in catalog['findings']:
    assert re.fullmatch(r'(appendix|sura)-\d{3}\.html',finding['source']), finding
    assert finding['section'] and finding['expected'] and finding['method'], finding
assert len(catalog['findings'])==164
assert len(catalog['queue'])==255
print('PASS: documented-source catalog, verification-only policy and no public arbitrary calculator or custom inputs.')
