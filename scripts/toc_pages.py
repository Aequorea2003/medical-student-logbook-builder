"""Find the page where each section starts, for a contents page with page numbers.
Usage: python3 toc_pages.py config.json built.pdf out.json
Page numbers follow the logbook's own numbering (the page after the cover is page 1)."""
import json, sys, os
import pypdf
cfg = json.load(open(sys.argv[1])); pdf = pypdf.PdfReader(sys.argv[2])
titles = [s.get('title', '') for s in cfg.get('sections', []) if s.get('divider', True)]
norm = lambda t: ' '.join(t.lower().split())
texts = [(p.extract_text() or '').replace('\n', ' ') for p in pdf.pages]
pages, start = [], 1
for i, t in enumerate(texts):   # skip past the contents page itself (it lists every title)
    if sum(norm(x) in norm(t) for x in titles) >= max(2, len(titles) // 2): start = i + 1; break
for t in titles:
    found = ''
    for i in range(start, len(texts)):
        if norm(t) in norm(texts[i]) or all(w in norm(texts[i]) for w in norm(t).split()):
            found = i; start = i + 1; break
    pages.append(found if found != '' else '')
json.dump(pages, open(sys.argv[3], 'w')); print('contents pages:', pages)
