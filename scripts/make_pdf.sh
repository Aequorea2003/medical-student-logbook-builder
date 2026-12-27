#!/usr/bin/env bash
# Build the logbook as Word and/or PDF.
# Usage: ./make_pdf.sh /abs/config.json "Output Name"     (config "output": "word" | "pdf" | "both", default both)
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"; CFG="$1"; NAME="${2:-Logbook}"
# Tidy the Word file: drop folder entries (some cloud services refuse them) and write clickable tick boxes
# as normal text, the way Word itself stores them, so every app shows an empty box
cleanzip() { python3 - "$1" <<'PY'
import sys, zipfile, shutil, re
p = sys.argv[1]; t = p + '.tmp'
sym = re.compile(r'<w:r><w:sym w:char="([0-9A-Fa-f]+)" w:font="([^"]+)"/></w:r>')
fix = lambda m: f'<w:r><w:rPr><w:rFonts w:ascii="{m[2]}" w:hAnsi="{m[2]}" w:eastAsia="{m[2]}" w:cs="{m[2]}"/></w:rPr><w:t>&#x{m[1]};</w:t></w:r>'
with zipfile.ZipFile(p) as a, zipfile.ZipFile(t, 'w', zipfile.ZIP_DEFLATED) as b:
    for i in a.infolist():
        if i.filename.endswith('/'): continue
        data = a.read(i)
        if i.filename == 'word/document.xml': data = sym.sub(fix, data.decode('utf-8')).encode('utf-8')
        b.writestr(i, data)
shutil.move(t, p)
PY
}
export NODE_PATH="${NODE_PATH:-$(npm root -g 2>/dev/null)}"
python3 "$DIR/prepare.py" "$CFG"
LOGBOOK_CONFIG="$CFG" OUT="$NAME.docx" node "$DIR/build.js"; cleanzip "$NAME.docx"
OUTMODE=$(python3 -c "import json;print(json.load(open('$CFG')).get('output','both'))")
CONTENTS=$(python3 -c "import json;print(json.load(open('$CFG')).get('contents','none'))")
topdf() { soffice --headless --convert-to pdf "$NAME.docx" >/dev/null 2>&1 || python3 /mnt/skills/public/docx/scripts/office/soffice.py --headless --convert-to pdf "$NAME.docx" >/dev/null 2>&1; }
if [ "$OUTMODE" != "word" ] || [ "$CONTENTS" = "pages" ]; then topdf; fi
if [ "$CONTENTS" = "pages" ]; then   # second pass: write the real page numbers into the contents page
  python3 "$DIR/toc_pages.py" "$CFG" "$NAME.pdf" build/toc_pages.json
  TOC_PAGES=build/toc_pages.json LOGBOOK_CONFIG="$CFG" OUT="$NAME.docx" node "$DIR/build.js"; cleanzip "$NAME.docx"
  [ "$OUTMODE" != "word" ] && topdf
fi
[ "$OUTMODE" = "word" ] && rm -f "$NAME.pdf"
[ "$OUTMODE" = "pdf" ] && rm -f "$NAME.docx"
echo "done: $NAME ($OUTMODE)"
