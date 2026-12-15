const fs = require('fs');
const L = require('./lib');
const { D, C, r, STRIP } = L;
const { Document, Packer, Paragraph, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, AlignmentType, VerticalAlign,
  TableLayoutType, HeightRule, ImageRun, Header, Footer, HorizontalPositionRelativeFrom: HP, VerticalPositionRelativeFrom: VP, TextWrappingType } = D;

const A4 = { width: 11906, height: 16838 };
const FILL = { IM: 'DCEBF8', ID: 'E3F1DF', Derma: 'F4E3F0' }; // soft colour per specialty
const HEAD = C.navy; // theme heading colour
const w = [520, 760, 1100, 1450, 1080, 2000, 2050, 1500]; // 10460
const TW = w.reduce((a, b) => a + b, 0);
const B = { style: BorderStyle.SINGLE, size: 4, color: 'FFFFFF' };
const borders = { top: B, bottom: B, left: B, right: B };

// rows come from a JSON file: [["IM","9/11","City Hospital OPD","Pt F","0000000","Migraine","Topiramate","Migraine prophylaxis"], ...]
// first item is the specialty key in FILL; arrays inside a cell = separate lines
const path = require('path');
const ROWS = JSON.parse(fs.readFileSync(path.resolve(process.env.LOP_ROWS || './lop_rows.json'), 'utf8'));
const rows = ROWS.rows;
if (ROWS.fill) Object.assign(FILL, ROWS.fill);

const txt = (t, o = {}) => (Array.isArray(t) ? t : [t]).map(x => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20, line: 252 }, children: [r(x, { size: o.size || 19, color: o.color || '262626', bold: o.bold })] }));
const c = (t, i, fill, o) => new TableCell({ width: { size: w[i], type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER, margins: { top: 60, bottom: 60, left: 70, right: 70 },
  shading: { type: ShadingType.CLEAR, fill, color: 'auto' }, children: txt(t, o) });

const head = () => new TableRow({ tableHeader: true, height: { value: 560, rule: HeightRule.ATLEAST },
  children: ['No.', 'Date', 'Location', 'Pt name', 'MRN', 'CC / Diagnosis', 'Management', 'LP'].map((h, i) => c(h, i, HEAD, { color: 'FFFFFF', size: 20 })) });
const body = rows.map(([sp, ...cells], k) => new TableRow({ cantSplit: true, height: { value: 1300, rule: HeightRule.ATLEAST },
  children: [c(String(k + 1), 0, FILL[sp], { color: HEAD }), ...cells.map((t, i) => c(t, i + 1, FILL[sp]))] }));
const lw = TW / (ROWS.legend || [1, 2, 3]).length;
const legend = new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: (ROWS.legend || [1, 2, 3]).map(() => lw), layout: TableLayoutType.FIXED, rows: [new TableRow({ height: { value: 460, rule: HeightRule.ATLEAST },
  children: (ROWS.legend || [['Internal Medicine · 15', 'IM'], ['Infectious Disease · 10', 'ID'], ['Dermatology · 5', 'Derma']]).map(([t, k]) => new TableCell({ width: { size: lw, type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER,
    shading: { type: ShadingType.CLEAR, fill: FILL[k], color: 'auto' }, children: txt(t, { color: HEAD, size: 19 }) })) })] });

const strip = new Header({ children: [new Paragraph({ children: [new ImageRun({ type: 'png', data: STRIP, transformation: { width: 794, height: 16 },
  floating: { horizontalPosition: { relative: HP.PAGE, offset: 0 }, verticalPosition: { relative: VP.PAGE, offset: 0 }, behindDocument: true, allowOverlap: true, wrap: { type: TextWrappingType.NONE } } })] })] });
const empty = () => new Header({ children: [new Paragraph({ children: [] })] });

const doc = new Document({
  styles: { default: { document: { run: { font: process.env.FONT || L.CONF.font || 'Arial', size: 20 } } } },
  sections: [{ properties: { titlePage: true, page: { size: A4, margin: { top: 1000, bottom: 700, left: 723, right: 723, header: 0, footer: 0 } } },
    headers: { first: strip, default: empty() }, footers: { first: new Footer({ children: [new Paragraph({ children: [] })] }), default: new Footer({ children: [new Paragraph({ children: [] })] }) },
    children: [
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 280 }, children: [r(ROWS.title || 'Log of Patients', { color: HEAD, size: 40 })] }),
      ...Array.from({ length: Math.ceil(rows.length / 10) }, (_, k) => k * 10).flatMap((s, k) => [
        ...(k ? [new Paragraph({ pageBreakBefore: true, spacing: { after: 0 }, children: [] })] : []),
        new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: w, rows: [head(), ...body.slice(s, s + 10)], layout: TableLayoutType.FIXED })]),
      new Paragraph({ spacing: { after: 160 }, children: [] }),
      legend,
    ] }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.env.OUT || 'Log of Patients.docx', b); console.log('ok'); });
