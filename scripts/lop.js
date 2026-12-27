// Optional: the Log of Patients as its OWN Word file (it is normally a section inside the logbook: item type "lop").
// Use this only if the student wants to print or submit it separately. Run prepare.py first.
// Usage: LOGBOOK_CONFIG=/abs/config.json [OUT="Log of Patients.docx"] node lop.js
// It uses the "lop" item from config.json sections (rows, areas, columns, title).
const fs = require('fs');
const L = require('./lib'); const F = require('./forms');
const { D, T, CONF, FONTS, MARGIN } = L;
const { Document, Packer, Paragraph, ImageRun, Header, Footer, HorizontalPositionRelativeFrom: HP, VerticalPositionRelativeFrom: VP, TextWrappingType } = D;
const item = (CONF.sections || []).flatMap(s => s.items || []).find(i => i.type === 'lop') || { rows: 30 };
const fl = (file, w, h) => new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: w, height: h },
  floating: { horizontalPosition: { relative: HP.PAGE, offset: 0 }, verticalPosition: { relative: VP.PAGE, offset: 0 }, behindDocument: true, allowOverlap: true, wrap: { type: TextWrappingType.NONE } } });
const hk = [];
if (T.assets.paperFirst) hk.push(fl(T.assets.paperFirst, 794, 1123)); else { if (T.assets.paper) hk.push(fl(T.assets.paper, 794, 1123)); if (T.assets.header) hk.push(fl(T.assets.header, 794, T.header.h < 1000 ? T.header.h : 1123)); }
const first = new Header({ children: [new Paragraph({ children: hk })] });
const rest = new Header({ children: [new Paragraph({ children: T.assets.paper ? [fl(T.assets.paper, 794, 1123)] : [] })] });
const top = Math.max(MARGIN.top, Math.round(((T.header.h || 0) < 1000 ? (T.header.h || 0) + 30 : 0) * 15));
const doc = new Document({
  styles: { default: { document: { run: { font: FONTS.body, size: 20 } } } },
  sections: [{ properties: { titlePage: true, page: { size: { width: 11906, height: 16838 }, margin: { top, bottom: 900, left: MARGIN.left - 500, right: MARGIN.right - 500, header: 0, footer: 0 } } },
    headers: { first, default: T.header.every ? first : rest }, footers: { default: new Footer({ children: [new Paragraph({ children: [] })] }) },
    children: F.logOfPatients(item) }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.env.OUT || 'Log of Patients.docx', b); console.log('wrote', process.env.OUT || 'Log of Patients.docx'); });
