#!/usr/bin/env python3
"""Build a derived English-text search index; never edit the AEV sources.
Run from repository root with Python and lxml. Text is whitespace-normalized.
"""
from collections import defaultdict
from pathlib import Path
from hashlib import sha256
import json
import re
from lxml import html

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "search-data"
OUT.mkdir(exist_ok=True)
MAX_BYTES = 160_000
MATCH = re.compile(r"^(\d+)\.\s+(.+)$", re.S)
OPENING = re.compile(r"^In the name of God, Most Gracious, Most Merciful\.?\*?$", re.I)
BOOK_PAGES = ["proclaiming-one-unified-religion.html", "preface.html", "introduction.html", "aev-index.html"]
SITE_PAGES = ["index.html", "start-here.html", "quran.html", "quran-chapters.html", "evidence.html", "verification.html", "verification-register.html", "appendices.html", "contact.html"]
sources = {}
groups = defaultdict(list)
chapter_metadata = []
appendix_metadata = []
def doc(path):
    raw = (ROOT / path).read_bytes()
    sources[path] = sha256(raw).hexdigest()
    return html.fromstring(raw)
def css_class(cls):
    return 'contains(concat(" ", normalize-space(@class), " "), " '+cls+' ")'
def clean(node):
    return " ".join(node.text_content().split())
def heading(tree):
    h = tree.xpath("//h1")
    if not h: raise ValueError("Missing page title")
    return clean(h[0])
def add(kind, title, path, text):
    if text:
        groups[kind].append([title, path, text])
def texts(node):
    # Text blocks and caption text only, not image OCR or large number blocks.
    candidates = node.xpath(".//h1 | .//h2 | .//h3 | .//h4 | .//p | .//li | .//figcaption | .//blockquote")
    tags = {"h1","h2","h3","h4","p","li","figcaption","blockquote"}
    selected = set(candidates)
    for e in candidates:
        if any(n.tag in {"nav","footer","script","style","table","pre"} for n in e.iterancestors()):
            continue
        if any(n in selected and n.tag in tags for n in e.iterancestors()):
            continue
        text = clean(e)
        if text:
            yield text
idx = doc("quran-chapters.html")
rows = idx.xpath("//table//tr[td]")
expected = {}
for r in rows:
    values = r.xpath("./td")
    if len(values) != 4: raise ValueError("Unexpected chapter row")
    n, name, transliteration, count = [clean(v) for v in values]
    expected[int(n)] = (name, transliteration, int(count))
if list(expected) != list(range(1, 115)): raise ValueError("Incomplete chapter index")
verse_count = 0
opening_count = 0
continuations = 0
for n in range(1, 115):
    path = f"sura-{n:03d}.html"
    tree = doc(path)
    name, translit, expected_count = expected[n]
    chapter_metadata.append([n, name, translit, expected_count])
    local = []
    last = None
    for e in tree.xpath("//div["+css_class("verse")+" or "+css_class("fn-block")+"]"):
        value = clean(e)
        if "fn-block" in (e.get("class") or "").split():
            link = path + (f"#v-{last[0]}" if last else "")
            label = f"Sura {n} · AEV footnote" + (f" near {n}:{last[0]}" if last else "")
            # Preserve reading text; insert spaces between block/table cells for searching.
            note = " ".join(" ".join(e.itertext()).split())
            add("footnote", label, link, note)
            continue
        match = MATCH.fullmatch(value)
        if match:
            last = [int(match[1]), match[2]]
            local.append(last)
        elif OPENING.fullmatch(value):
            opening_count += 1
            add("opening", f"Sura {n} · Unnumbered opening Basmalah", path, value)
        elif not value or re.fullmatch(r"[♦\s]+", value):
            continue
        else:
            if last is None: raise ValueError(f"Unattached continuation in {path}: {value[:50]}")
            last[1] += " " + value
            continuations += 1
    if [v[0] for v in local] != list(range(1,expected_count+1)):
        raise ValueError(f"Verse sequence mismatch: {path}")
    for v, text in local:
        add("verse", f"{n}:{v} · {name}", f"{path}#v-{v}", text)
    verse_count += len(local)
if (verse_count,opening_count) != (6234,112):
    raise ValueError(f"Unexpected numbered or opening structure: {verse_count}, {opening_count}")
for n in range(1,39):
    path = f"appendix-{n:03d}.html"
    tree = doc(path)
    title = f"Appendix {n} · {heading(tree)}"
    body = tree.xpath('//*[@id="appendix-body" or '+css_class("appendix-body")+']')
    if len(body) != 1: raise ValueError(f"Missing appendix body: {path}")
    blocks = list(texts(body[0]))
    if not blocks: blocks = [heading(tree)] # table-only appendix: title searchable
    appendix_metadata.append([n,title,path])
    for block in blocks:
        add("appendix",title,path,block)
for path in BOOK_PAGES + SITE_PAGES:
    tree = doc(path)
    body = tree.xpath("//main") or tree.xpath('//div['+css_class("container")+']') or tree.xpath("//body")
    blocks = list(texts(body[0]))
    if not blocks: raise ValueError(f"Empty page: {path}")
    kind = "book" if path in BOOK_PAGES else "page"
    for block in blocks:
        add(kind,heading(tree),path,block)
# Chapter names and transliterations have their own direct entry.
for n,name,translit,count in chapter_metadata:
    add("chapter",f"Sura {n} · {name}",f"sura-{n:03d}.html",f"{name} ({translit}) · {count} numbered verses")
manifest = {
    "schema":1,"suite":"SubmitToGod.org AEV search (navigation only)",
    "scope":"Numbered and unnumbered opening verses, continuation text, AEV footnotes, appendix headings/prose/captions, front matter, chapter names and site pages. No image OCR or large table/number-block search.",
    "counts":{"numberedVerses":verse_count,"unnumberedOpenings":opening_count,"continuationRows":continuations,"suras":len(chapter_metadata),"appendices":len(appendix_metadata),"footnotes":len(groups["footnote"])},
    "chapters":chapter_metadata,"sources":dict(sorted(sources.items())),"shards":[]
}
def encode(items):
    return json.dumps(items,ensure_ascii=False,separators=(",",":")).encode("utf-8")
# Write bounded deterministic shards. No canonical HTML is modified.
for stale in OUT.glob("*.json"):
    stale.unlink()
for kind in ["verse","opening","chapter","footnote","appendix","book","page"]:
    batch=[]; size=2; part=1
    for row in groups[kind]:
        n=len(encode(row))+1
        if n>MAX_BYTES: raise ValueError(f"Too long entry: {kind}")
        if batch and size+n>MAX_BYTES:
            data=encode(batch); name=f"{kind}-{part:02d}.json"; (OUT/name).write_bytes(data)
            manifest["shards"].append({"kind":kind,"file":name,"count":len(batch),"sha256":sha256(data).hexdigest()})
            part+=1; batch=[]; size=2
        batch.append(row);size+=n
    if batch:
        data=encode(batch);name=f"{kind}-{part:02d}.json";(OUT/name).write_bytes(data)
        manifest["shards"].append({"kind":kind,"file":name,"count":len(batch),"sha256":sha256(data).hexdigest()})
(OUT/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("Indexed:",manifest["counts"],"shards:",len(manifest["shards"]),"bytes:",sum(p.stat().st_size for p in OUT.glob("*.json")))
