const fs = require('fs');
const D = require('docx');
const { Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, AlignmentType,
  ImageRun, PageBreak, VerticalAlign, HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TableLayoutType, HeightRule } = D;

const TH = require('./theme').load();
const CONF = require('./theme').config();
// title alignment: 'center' (default) or 'left'
const ALIGN = (CONF.align === 'left') ? 'left' : 'center';
const C = { navy: TH.heading, blue: TH.sub, sky: TH.accent, cyan: TH.accent, tint: TH.tint, tint2: TH.tint, tint3: TH.tint3, line: TH.line, grey: '808080', text: '262626', coverText: TH.coverText, coverSub: TH.coverSub };
const TW = 9638; // text width (A4, 2 cm margins)
const STRIP = fs.readFileSync(__dirname + '/../assets/strip.png');
const COVER = fs.readFileSync(__dirname + '/../assets/cover.png');

const r = (t, o = {}) => new TextRun({ text: t, ...o });
// [[text]] = detail to verify (yellow highlight)
const rich = (t, o = {}) => String(t).split(/(\[\[.*?\]\])/).filter(Boolean).map(p => p.startsWith('[[') ? r(p.slice(2, -2), process.env.HIGHLIGHT === '1' ? { ...o, highlight: 'yellow' } : o) : r(p, o));
const P = (runs, o = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [typeof runs === 'string' ? r(runs) : runs], spacing: { after: 80, line: 276 }, ...o });
const body = (t) => P(rich(t), { alignment: AlignmentType.JUSTIFIED, spacing: { after: 100, line: 276 } });
const brk = () => new Paragraph({ children: [new PageBreak()] });

// labelled bullet: "Label: text"
const lb = (label, text) => new Paragraph({ numbering: { reference: 'bul', level: 0 }, spacing: { after: 60, line: 264 },
  children: label ? [...rich(label + ': ', { bold: true, color: C.navy }), ...rich(text)] : rich(text) });
const bl = (text) => lb(null, text);
const bls = (arr) => arr.map(x => Array.isArray(x) ? lb(x[0], x[1]) : bl(x));

// form section bar (like the blue bars in the original form)
const bar = (t, subt) => {
  const out = [new Paragraph({ keepNext: true, spacing: { before: 320, after: subt ? 20 : 120 }, children: [r(t, { bold: true, color: C.navy, size: 28 })] })];
  if (subt) out.push(new Paragraph({ keepNext: true, spacing: { after: 120 }, children: [r(subt, { italics: true, color: C.grey, size: 19 })] }));
  return out;
};
const sub = (t) => new Paragraph({ keepNext: true, spacing: { before: 180, after: 60 }, children: [r(t, { color: C.blue, size: 23 })] });

// dotted writing lines
const dots = () => new TextRun({ text: '\t', color: 'A6A6A6' });
const tabs = (w) => [{ type: D.TabStopType.RIGHT, position: w, leader: 'underscore' }];
const lines = (n = 2) => Array.from({ length: n }, () => new Paragraph({ tabStops: tabs(TW), spacing: { before: 160, after: 0 }, children: [dots()] }));

const strip = (w = TW / 15, h = 6) => new Paragraph({ spacing: { after: 160 }, children: [new ImageRun({ type: 'png', data: STRIP, transformation: { width: Math.round(w), height: h } })] });

// form title block
const formTitle = (title, subtitle) => [
  new Paragraph({ alignment: ALIGN === 'left' ? AlignmentType.LEFT : AlignmentType.CENTER, spacing: { after: 40 }, children: [r(title, { color: C.navy, size: 36 })] }),
  ...(subtitle ? [new Paragraph({ alignment: ALIGN === 'left' ? AlignmentType.LEFT : AlignmentType.CENTER, spacing: { after: 240 }, children: [r(subtitle, { color: C.blue, size: 22 })] })] : [new Paragraph({ spacing: { after: 200 }, children: [] })]),
];

const bdr = (c = C.line) => ({ style: BorderStyle.SINGLE, size: 4, color: c });
const allB = (c) => ({ top: bdr(c), bottom: bdr(c), left: bdr(c), right: bdr(c) });

// generic cell
function cell(content, w, o = {}) {
  let kids;
  if (content === undefined || content === null || content === '') kids = [new Paragraph({ children: [] })];
  else if (typeof content === 'string') kids = [new Paragraph({ spacing: { after: 0, line: 252 }, alignment: o.align, children: rich(content, { bold: o.bold, color: o.color, size: o.size || 19 }) })];
  else if (Array.isArray(content)) kids = content.map(x => typeof x === 'string'
    ? new Paragraph({ spacing: { after: 20, line: 252 }, alignment: o.align, children: rich(x, { bold: o.bold, color: o.color, size: o.size || 19 }) }) : x);
  else kids = [content];
  return new TableCell({ width: { size: w, type: WidthType.DXA }, children: kids, borders: allB(o.bc),
    shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 }, verticalAlign: o.v || VerticalAlign.CENTER,
    columnSpan: o.span, rowSpan: o.rowSpan });
}

// table with header row
function table(widths, head, rows, o = {}) {
  const tr = [];
  if (head) tr.push(new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, widths[i], { bold: true, color: C.navy, fill: C.tint, size: 18, align: o.headAlign })) }));
  rows.forEach(row => tr.push(new TableRow({ cantSplit: o.cantSplit !== false, height: o.rowH ? { value: o.rowH, rule: HeightRule.ATLEAST } : undefined,
    children: row.map((c, i) => cell(c, widths[i], { bold: o.firstBold && i === 0, color: o.firstBold && i === 0 ? C.navy : undefined, fill: o.firstFill && i === 0 ? C.tint2 : undefined, align: o.align && o.align[i], v: VerticalAlign.TOP })) })));
  return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows: tr, layout: TableLayoutType.FIXED });
}

// key-value info grid (2 pairs per row)
function info(pairs) {
  pairs = pairs.filter(p => !/^Student/.test(p[0]));
  const w = [1700, 3119, 1700, 3119];
  const rows = [];
  for (let i = 0; i < pairs.length; i += 2) {
    const a = pairs[i], b = pairs[i + 1] || ['', ''];
    const fill = (i / 2) % 2 ? C.tint3 : C.tint;
    const o = { fill, bc: 'FFFFFF', size: 19 };
    rows.push(new TableRow({ height: { value: 440, rule: HeightRule.ATLEAST }, children: [
      cell(a[0] + ':', w[0], { ...o, color: C.navy }), cell(a[1], w[1], { ...o, color: '595959' }),
      cell(b[0] ? b[0] + ':' : '', w[2], { ...o, color: C.navy }), cell(b[1], w[3], { ...o, color: '595959' })] }));
  }
  return new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: w, rows, layout: TableLayoutType.FIXED });
}

const gap = (a = 120) => new Paragraph({ spacing: { after: a }, children: [] });

// boxed field (tutor/assessor signature etc.)
function box(title, lineLabels, w = TW, minH) {
  const kids = [new Paragraph({ spacing: { after: 120 }, children: [r(title, { bold: true, color: C.navy, size: 20 })] })];
  lineLabels.forEach(l => kids.push(new Paragraph({ tabStops: tabs(w - 380), spacing: { before: 160, after: 40 }, children: [r(l, { size: 19, color: C.grey }), dots()] })));
  return new Table({ width: { size: w, type: WidthType.DXA }, columnWidths: [w], layout: TableLayoutType.FIXED,
    rows: [new TableRow({ height: minH ? { value: minH, rule: HeightRule.ATLEAST } : undefined, children: [new TableCell({ width: { size: w, type: WidthType.DXA }, borders: allB(C.sky),
      margins: { top: 120, bottom: 160, left: 180, right: 180 }, children: kids })] })] });
}

// two boxes side by side
function boxes2(a, b) {
  const w = (TW - 0) / 2;
  const mk = (spec) => {
    const kids = [new Paragraph({ spacing: { after: 40 }, children: [r(spec.title, { bold: true, color: C.navy, size: 20 })] })];
    if (spec.note) kids.push(new Paragraph({ spacing: { after: 80 }, children: [r(spec.note, { italics: true, color: C.grey, size: 17 })] }));
    (spec.parts || [{ label: '', n: spec.n || 6 }]).forEach(p => {
      if (p.label) kids.push(new Paragraph({ spacing: { before: 120, after: 0 }, children: [r(p.label, { bold: true, size: 19, color: C.blue })] }));
      for (let i = 0; i < p.n; i++) kids.push(new Paragraph({ tabStops: tabs(w - 340), spacing: { before: 170, after: 0 }, children: [dots()] }));
    });
    return new TableCell({ width: { size: w, type: WidthType.DXA }, borders: allB(C.sky), margins: { top: 120, bottom: 160, left: 160, right: 160 }, verticalAlign: VerticalAlign.TOP, children: kids });
  };
  return new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: [w, w], layout: TableLayoutType.FIXED, rows: [new TableRow({ children: [mk(a), mk(b)] })] });
}

// rating table
function rating(items, scale) {
  const w = [4038, 1120, 1120, 1120, 1120, 1120];
  return table(w, ['Generic attributes', ...scale], items.map(i => [i, '', '', '', '', '']), { firstBold: false, rowH: 340, headAlign: AlignmentType.CENTER });
}

module.exports = { ALIGN, CONF, rich, D, C, TW, STRIP, COVER, r, P, body, brk, lb, bl, bls, bar, sub, lines, strip, formTitle, cell, table, info, gap, box, boxes2, rating, allB, bdr };
