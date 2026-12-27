// Log of Patients as its own Word file, in the logbook's style. Run prepare.py first.
// Usage: LOGBOOK_CONFIG=/abs/config.json LOP_ROWS=rows.json [OUT=file.docx] node lop.js
// rows.json = { "title": "Log of Patients", "rows": [["IM", "", "", "", "", "", "", ""], ...],
//               "legend": [["Internal Medicine · 15", "IM"], ...], "fill": {"IM": "#hex"} (optional) }
// Rows stay EMPTY for the student to fill. First item of each row is the area key; 10 rows per page.
const fs = require('fs'), path = require('path');
const L = require('./lib');
const { D, T, col, r, FONTS, hp } = L;
const { Document, Packer, Paragraph, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, AlignmentType, VerticalAlign,
  TableLayoutType, HeightRule, ImageRun, Header, Footer, HorizontalPositionRelativeFrom: HP, VerticalPositionRelativeFrom: VP, TextWrappingType } = D;

const ROWS = JSON.parse(fs.readFileSync(path.resolve(process.env.LOP_ROWS || './lop_rows.json'), 'utf8'));
const keys = [...new Set((ROWS.legend || []).map(l => l[1]).concat(ROWS.rows.map(x => x[0])))];
const mix = (h, t) => { const n = parseInt(h, 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (255 - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase(); };
const FILL = {}; keys.forEach((k, i) => { FILL[k] = mix(col('set' + (i % 5)), T.palette.type === 'pastel' ? 0.35 : 0.8); });
Object.entries(ROWS.fill || {}).forEach(([k, v]) => { FILL[k] = v.replace('#', '').toUpperCase(); });
const HEAD = col('head');
const w = [520, 760, 1100, 1450, 1080, 2000, 2050, 1500]; const TW = w.reduce((a, b) => a + b, 0);
const B = { style: BorderStyle.SINGLE, size: 6, color: 'FFFFFF' }; const borders = { top: B, bottom: B, left: B, right: B };
const txt = (t, o = {}) => (Array.isArray(t) ? t : [t]).map(x => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20, line: 252 }, children: [r(x, { size: o.size || 19, color: o.color || '262626', bold: o.bold })] }));
const c = (t, i, fill, o) => new TableCell({ width: { size: w[i], type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER, margins: { top: 60, bottom: 60, left: 70, right: 70 },
  shading: { type: ShadingType.CLEAR, fill, color: 'auto' }, children: txt(t, o) });
const cols = ROWS.columns || ['No.', 'Date', 'Location', 'Patient', 'File No.', 'CC / Diagnosis', 'Management', 'Learning point'];
const head = () => new TableRow({ tableHeader: true, height: { value: 560, rule: HeightRule.ATLEAST }, children: cols.map((h, i) => c(h, i, HEAD, { color: 'FFFFFF', size: 18, bold: true })) });
const body = ROWS.rows.map(([sp, ...cells], k) => new TableRow({ cantSplit: true, height: { value: 1300, rule: HeightRule.ATLEAST },
  children: [c(String(k + 1), 0, FILL[sp] || col('wash'), { color: HEAD }), ...cells.map((t, i) => c(t, i + 1, FILL[sp] || col('wash')))] }));
const legend = (ROWS.legend || []);
const lw = TW / Math.max(1, legend.length);
const legendT = legend.length ? [new Paragraph({ spacing: { after: 160 }, children: [] }), new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: legend.map(() => lw), layout: TableLayoutType.FIXED,
  rows: [new TableRow({ height: { value: 460, rule: HeightRule.ATLEAST }, children: legend.map(([t, k]) => new TableCell({ width: { size: lw, type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER,
    shading: { type: ShadingType.CLEAR, fill: FILL[k], color: 'auto' }, children: txt(t, { color: HEAD, size: 19 }) })) })] })] : [];
const fl = (file, wpx, hpx) => new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: wpx, height: hpx },
  floating: { horizontalPosition: { relative: HP.PAGE, offset: 0 }, verticalPosition: { relative: VP.PAGE, offset: 0 }, behindDocument: true, allowOverlap: true, wrap: { type: TextWrappingType.NONE } } });
const hk = [];
if (T.assets.paperFirst) hk.push(fl(T.assets.paperFirst, 794, 1123)); else { if (T.assets.paper) hk.push(fl(T.assets.paper, 794, 1123)); if (T.assets.header) hk.push(fl(T.assets.header, 794, T.header.h < 1000 ? T.header.h : 1123)); }
const hdr = new Header({ children: [new Paragraph({ children: hk })] });
const plain = new Header({ children: [new Paragraph({ children: T.assets.paper ? [fl(T.assets.paper, 794, 1123)] : [] })] });
const doc = new Document({
  styles: { default: { document: { run: { font: FONTS.body, size: 20 } } } },
  sections: [{ properties: { titlePage: true, page: { size: { width: 11906, height: 16838 }, margin: { top: 1100 + (T.header.h && T.header.h < 1000 ? T.header.h * 8 : 0), bottom: 700, left: 723, right: 723, header: 0, footer: 0 } } },
    headers: { first: hdr, default: T.header.every ? hdr : plain }, footers: { default: new Footer({ children: [new Paragraph({ children: [] })] }) },
    children: [
      new Paragraph({ alignment: L.AL, spacing: { after: 280 }, children: [r(ROWS.title || 'Log of Patients', { color: HEAD, size: hp(L.S.titleSize || 28), bold: !!L.S.titleBold, font: FONTS.heading })] }),
      ...Array.from({ length: Math.ceil(ROWS.rows.length / 10) }, (_, k) => k * 10).flatMap((s, k) => [
        ...(k ? [new Paragraph({ pageBreakBefore: true, spacing: { after: 0 }, children: [] })] : []),
        new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: w, rows: [head(), ...body.slice(s, s + 10)], layout: TableLayoutType.FIXED })]),
      ...legendT] }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.env.OUT || 'Log of Patients.docx', b); console.log('wrote', process.env.OUT || 'Log of Patients.docx'); });
