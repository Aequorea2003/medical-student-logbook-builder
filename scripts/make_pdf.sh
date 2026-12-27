#!/usr/bin/env bash
# Build the logbook as Word and/or PDF.
# Usage: ./make_pdf.sh /abs/config.json "Output Name"     (config "output": "word" | "pdf" | "both", default both)
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"; CFG="$1"; NAME="${2:-Logbook}"
# Word files from the docx library contain folder entries, which some cloud services refuse to open: remove them
cleanzip() { python3 - "$1" <<'PY'
import sys, zipfile, shutil
p = sys.argv[1]; t = p + '.tmp'
with zipfile.ZipFile(p) as a, zipfile.ZipFile(t, 'w', zipfile.ZIP_DEFLATED) as b:
    for i in a.infolist():
        if not i.filename.endswith('/'): b.writestr(i, a.read(i))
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
