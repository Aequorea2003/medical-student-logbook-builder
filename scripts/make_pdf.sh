#!/usr/bin/env bash
# Build the logbook as Word and/or PDF.
# Usage: ./make_pdf.sh /abs/config.json "Output Name"   (config "output": "word" | "pdf" | "both", default both)
set -e; DIR="$(cd "$(dirname "$0")" && pwd)"; CFG="$1"; NAME="${2:-Logbook}"
python3 "$DIR/make_assets.py" "$CFG"
LOGBOOK_CONFIG="$CFG" OUT="$NAME.docx" node "$DIR/build.js"
OUTMODE=$(python3 -c "import json;print(json.load(open('$CFG')).get('output','both'))")
if [ "$OUTMODE" != "word" ]; then
  soffice --headless --convert-to pdf "$NAME.docx" >/dev/null 2>&1 || python3 /mnt/skills/public/docx/scripts/office/soffice.py --headless --convert-to pdf "$NAME.docx" >/dev/null 2>&1
fi
[ "$OUTMODE" = "pdf" ] && rm -f "$NAME.docx"
echo "done: $NAME ($OUTMODE)"
