"""Assemble a final PDF from pieces in order, e.g. the built cover/dividers + untouched official forms.
Usage: python3 merge_pdf.py plan.json out.pdf
plan.json = [{"pdf": "built.pdf", "pages": "1-2"}, {"pdf": "official.pdf", "pages": "5-9"}, {"pdf": "built.pdf", "pages": "3"}]
Pages are 1-based; "all" for every page. Every page is scaled to A4 so sizes match."""
import sys, json, pymupdf
plan = json.load(open(sys.argv[1])); out = pymupdf.open(); A4 = pymupdf.paper_rect('a4')
def rng(s, n):
    if s in (None, 'all'): return list(range(n))
    res = []
    for part in str(s).split(','):
        a, _, b = part.partition('-'); a = int(a); b = int(b) if b else a; res += list(range(a - 1, b))
    return res
for step in plan:
    src = pymupdf.open(step['pdf'])
    for i in rng(step.get('pages'), len(src)):
        r = src[i].rect; land = r.width > r.height
        page = out.new_page(width=A4.height if land else A4.width, height=A4.width if land else A4.height)
        page.show_pdf_page(page.rect, src, i)
out.save(sys.argv[2], garbage=3, deflate=True); print('merged', len(out), 'pages ->', sys.argv[2])
