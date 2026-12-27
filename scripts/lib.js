// Shared building blocks. Every look comes from build/theme.json (written by prepare.py), so these helpers
// work for every style. Sizes in style files are in reference pixels (A4 = 794 x 1123 px); 1 px = 15 twips.
const fs = require('fs'), path = require('path');
const D = require('docx');
const { Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, AlignmentType,
  PageBreak, VerticalAlign, TableLayoutType, HeightRule } = D;

const cfgPath = path.resolve(process.env.LOGBOOK_CONFIG || './config.json');
const CONF = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const T = JSON.parse(fs.readFileSync(path.join(path.dirname(cfgPath), 'build', 'theme.json'), 'utf8'));
const K = T.colors;
// "formLook": "official" keeps the official layout and wording and only changes colours (option "same forms, just my colours")
const S = CONF.formLook === 'official' ? { titleAlign: 'center', titleSize: 26, titleBold: true, heading: 'plain', headingSize: 16, info: 'tint', lines: 'single', check: 'square', sig: 'box', subColor: 'subtext' }
  : (T.style.form || {});
const col = (ref, fb = '262626') => (ref ? (K[ref] || (/^#?[0-9A-Fa-f]{6}$/.test(ref) ? ref.replace('#', '').toUpperCase() : fb)) : fb);
const FONTS = { heading: T.style.fonts.heading, body: (CONF.font || T.style.fonts.body), label: T.style.fonts.label || 'Courier New' };
if (CONF.font) FONTS.heading = CONF.headingFont || CONF.font;
const PRINT = CONF.print || {};
const LAND = T.size.landscape;
const PAGE = LAND ? { width: 16838, height: 11906 } : { width: 11906, height: 16838 };
const GUTTER = PRINT.printed && PRINT.binding ? 567 : 0;          // extra inner margin for a ring binder or spiral
const MARGIN = { top: 1134, bottom: 1134, left: 1134 + GUTTER, right: 1134 };
const TW = PAGE.width - MARGIN.left - MARGIN.right;                 // text width in twips
// "fill": "hand" (writing lines, for printed logbooks) or "computer" (typing boxes that grow, clickable tick boxes).
// Default: computer for digital logbooks, hand for printed ones.
const HAND = (CONF.fill || ((CONF.print || {}).printed ? 'hand' : 'computer')) === 'hand';
const C = { navy: col('head'), blue: col('subtext'), sky: col('mid'), tint: col('soft'), tint2: col('wash'), tint3: col('soft'), line: col('line'), grey: '808080', text: '262626' };
const ALIGN = S.titleAlign === 'left' ? 'left' : 'center';
const AL = ALIGN === 'left' ? AlignmentType.LEFT : AlignmentType.CENTER;
const hp = (px) => Math.round(px * 1.5);                            // reference px -> half-points

const r = (t, o = {}) => new TextRun({ text: t, font: FONTS[o.fontRole || 'body'], ...o, fontRole: undefined });
// [[text]] = detail to verify (yellow highlight when HIGHLIGHT=1)
const rich = (t, o = {}) => String(t).split(/(\[\[.*?\]\])/).filter(Boolean).map(p => p.startsWith('[[') ? r(p.slice(2, -2), process.env.HIGHLIGHT === '1' ? { ...o, highlight: 'yellow' } : o) : r(p, o));
const P = (runs, o = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [typeof runs === 'string' ? r(runs) : runs], spacing: { after: 80, line: 276 }, ...o });
const body = (t) => P(rich(t), { alignment: AlignmentType.JUSTIFIED, spacing: { after: 100, line: 276 } });
const brk = () => new Paragraph({ children: [new PageBreak()] });
const gap = (a = 120) => new Paragraph({ spacing: { after: a }, children: [] });

const lb = (label, text) => new Paragraph({ numbering: { reference: 'bul', level: 0 }, spacing: { after: 60, line: 264 },
  children: label ? [...rich(label + ': ', { bold: true, color: C.navy }), ...rich(text)] : rich(text) });
const bl = (text) => lb(null, text);
const bls = (arr) => arr.map(x => Array.isArray(x) ? lb(x[0], x[1]) : bl(x));

const CHECK = S.check === 'circle' ? '○' : '☐';
const lumi = (h) => { const n = parseInt(h, 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0); };
const onFill = (fill) => (lumi(fill) < 0.3 ? 'FFFFFF' : col('head'));   // readable text colour on a filled background
const caps = (t, on) => (on ? String(t).toUpperCase() : String(t));

// ---------- headings ----------
function bar(t, subt) {
  const size = hp(S.headingSize || 17), H = S.heading || 'plain';
  const base = { keepNext: true, spacing: { before: 340, after: subt ? 20 : 120 } };
  let p;
  if (H === 'rule') p = new Paragraph({ ...base, border: { top: { style: BorderStyle.SINGLE, size: 18, color: col('ink'), space: 6 } },
    children: [r(caps(t, true), { bold: true, size, color: col('head'), characterSpacing: 20, fontRole: 'heading' })] });
  else if (H === 'centerCaps') p = new Paragraph({ ...base, alignment: AlignmentType.CENTER,
    children: [r(caps(t, true), { size, color: col('head'), characterSpacing: 40, fontRole: 'heading' })] });
  else if (H === 'pill') p = new Paragraph({ ...base,
    children: [r('  ' + t + '  ', { bold: true, size, color: onFill(col(S.pillColor || 'set1')), shading: { type: ShadingType.CLEAR, fill: col(S.pillColor || 'set1'), color: 'auto' }, fontRole: 'heading' })] });
  else if (H === 'bar') p = new Paragraph({ ...base,
    children: [r(' ' + caps(t, true) + ' ', { bold: true, size, color: 'FFFFFF', shading: { type: ShadingType.CLEAR, fill: col('black'), color: 'auto' }, fontRole: 'heading' })] });
  else if (H === 'label') p = new Paragraph({ ...base,
    children: [r(caps(t, true), { bold: true, size, color: col('subtext'), characterSpacing: 40, fontRole: 'label' })] });
  else p = new Paragraph({ ...base, children: [r(t, { bold: S.headingBold !== false, size, color: col('head'), fontRole: 'heading' })] });
  const out = [p];
  if (subt) out.push(new Paragraph({ keepNext: true, spacing: { after: 120 }, alignment: H === 'centerCaps' ? AlignmentType.CENTER : undefined, children: [r(subt, { italics: true, color: C.grey, size: 19 })] }));
  return out;
}
const sub = (t) => new Paragraph({ keepNext: true, spacing: { before: 180, after: 40 }, children: [r(t, { color: col('subtext'), size: 22, italics: !!S.subheadItalic })] });

// ---------- writing lines (tab leaders, so every line shows in Word and in the PDF) ----------
const LEAD = { single: 'underscore', dotted: 'dot', dashed: 'hyphen', thick: 'underscore' }[S.lines || 'single'];
const lineColor = S.lines === 'thick' ? '111111' : col(S.lineColor || 'B8B8B8');
const leaderLine = (width, before, label) => new Paragraph({ tabStops: [{ type: D.TabStopType.RIGHT, position: width, leader: LEAD }], spacing: { before, after: 0 },
  children: [...(label ? [r(label, { size: 19, color: C.grey })] : []), r('\t', { color: lineColor, bold: S.lines === 'thick', size: 20 })] });
const writeLine = (h = HAND ? 205 : 130, w = TW) => leaderLine(w, h);
// typing box for digital logbooks: one bordered cell; click inside and type, it grows as the text grows
const BOX_B = S.lines === 'thick' ? ['111111', 12, BorderStyle.SINGLE] : S.lines === 'dotted' ? [col('mid'), 6, BorderStyle.DOTTED] : S.lines === 'dashed' ? [col('mid'), 6, BorderStyle.DASHED] : [col(S.lineColor || 'line'), 6, BorderStyle.SINGLE];
function typeBox(n = 2, w = TW) {
  const b = { style: BOX_B[2], size: BOX_B[1], color: BOX_B[0] };
  return new Table({ width: { size: w, type: WidthType.DXA }, columnWidths: [w], layout: TableLayoutType.FIXED,
    rows: [new TableRow({ height: { value: Math.max(1, n) * 290 + 60, rule: HeightRule.ATLEAST }, children: [new TableCell({ width: { size: w, type: WidthType.DXA },
      borders: { top: b, bottom: b, left: b, right: b }, shading: { type: ShadingType.CLEAR, fill: T.paper !== 'FFFFFF' ? 'FFFFFF' : (S.boxFill ? col(S.boxFill) : 'FFFFFF'), color: 'auto' },
      margins: { top: 80, bottom: 80, left: 120, right: 120 }, verticalAlign: VerticalAlign.TOP, children: [new Paragraph({ children: [] })] })] })] });
}
const thin = () => new Paragraph({ spacing: { before: 0, after: 0, line: 60, lineRule: D.LineRuleType.EXACT }, children: [r('', { size: 2 })] });
const lines = (n = 2) => (HAND ? Array.from({ length: n }, () => writeLine()) : [thin(), typeBox(n), thin()]);
// tick box: a real clickable check box in Word when typed, a printed symbol when filled by hand
const tick = () => (HAND ? r(CHECK, { color: col('subtext'), size: 22 })
  : new D.CheckBox(S.check === 'circle' ? { checkedState: { value: '25C9', font: 'Segoe UI Symbol' }, uncheckedState: { value: '25CB', font: 'Segoe UI Symbol' } } : {}));

// ---------- form title ----------
const formTitle = (title, subtitle) => [
  new Paragraph({ alignment: AL, spacing: { after: 40 }, children: [r(caps(title, S.titleCaps), { color: col('head'), size: hp(S.titleSize || 28), bold: !!S.titleBold, fontRole: 'heading' })] }),
  ...(subtitle ? [new Paragraph({ alignment: AL, spacing: { after: 260 }, children: [r(subtitle, { color: col(S.subColor || 'subtext'), size: 20, italics: !!S.subItalic, fontRole: S.subFont || 'body' })] })] : [gap(200)]),
];

// ---------- cells and tables ----------
const bdr = (c = C.line, size = 4, style = BorderStyle.SINGLE) => ({ style, size, color: c });
const allB = (c, size, style) => ({ top: bdr(c, size, style), bottom: bdr(c, size, style), left: bdr(c, size, style), right: bdr(c, size, style) });
const NOB = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const TBL0 = {   // table look per info style
  tint:  { head: col('soft'), headText: col('head'), border: () => allB('FFFFFF', 8) , rowB: col('line') },
  lines: { head: null, headText: col('head'), border: () => ({ top: NOB, left: NOB, right: NOB, bottom: bdr(col('line'), 4) }), rowB: col('line') },
  dark:  { head: col('ink'), headText: 'FFFFFF', border: () => allB('FFFFFF', 8), rowB: 'DDDDDD' },
  boxed: { head: col('accent'), headText: '111111', border: () => allB('111111', 12), rowB: '111111' },
}; const TBL = TBL0[S.info || 'tint']; TBL.headText = TBL.head ? onFill(TBL.head) : TBL.headText;

function cell(content, w, o = {}) {
  let kids;
  const ro = { bold: o.bold, color: o.color, size: o.size || 19, fontRole: o.fontRole };
  if (content === undefined || content === null || content === '') kids = [new Paragraph({ alignment: o.align, children: o.glyph ? [tick()] : [] })];
  else if (typeof content === 'string') kids = [new Paragraph({ spacing: { after: 0, line: 252 }, alignment: o.align, children: rich(content, ro) })];
  else if (Array.isArray(content)) kids = content.map(x => typeof x === 'string' ? new Paragraph({ spacing: { after: 20, line: 252 }, alignment: o.align, children: rich(x, ro) }) : x);
  else kids = [content];
  return new TableCell({ width: { size: w, type: WidthType.DXA }, children: kids, borders: o.borders || allB(o.bc || C.line),
    shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 }, verticalAlign: o.v || VerticalAlign.CENTER, columnSpan: o.span, rowSpan: o.rowSpan });
}

// table with header row; o.checks = column indexes that get a tick box glyph
function table(widths, head, rows, o = {}) {
  const sc = (w) => widths.map(x => Math.round(x * TW / widths.reduce((a, b) => a + b, 0)));
  const ws = o.fit === false ? widths : sc(widths);
  const tr = [];
  const hb = S.info === 'lines' ? { top: NOB, left: NOB, right: NOB, bottom: bdr(col('mid'), 8) } : allB(S.info === 'boxed' ? '111111' : col('line'), S.info === 'boxed' ? 12 : 4);
  const rb = S.info === 'lines' ? { top: NOB, left: NOB, right: NOB, bottom: bdr(col('line'), 4) } : allB(S.info === 'boxed' ? '111111' : col('line'), S.info === 'boxed' ? 8 : 4);
  if (head) tr.push(new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, ws[i], { bold: true, color: TBL.headText, fill: TBL.head || undefined, size: 18, align: o.headAlign || (i ? AlignmentType.CENTER : undefined), borders: hb })) }));
  rows.forEach(row => tr.push(new TableRow({ cantSplit: o.cantSplit !== false, height: o.rowH ? { value: o.rowH, rule: HeightRule.ATLEAST } : undefined,
    children: row.map((c, i) => cell(c, ws[i], { bold: o.firstBold && i === 0, color: o.firstBold && i === 0 ? col('head') : undefined, fill: o.firstFill && i === 0 ? col('wash') : undefined,
      align: (o.align && o.align[i]) || (o.checks && o.checks.includes(i) ? AlignmentType.CENTER : undefined), v: VerticalAlign.TOP, borders: rb,
      glyph: o.checks && o.checks.includes(i) ? CHECK : undefined })) })));
  return new Table({ width: { size: ws.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: ws, rows: tr, layout: TableLayoutType.FIXED });
}

// key-value info grid (2 pairs per row). Student name and ID never go inside forms.
function info(pairs) {
  pairs = pairs.filter(p => !/^Student/.test(p[0]));
  const w = [0.17, 0.33, 0.17, 0.33].map(f => Math.round(f * TW));
  const rows = [];
  const lf = S.infoLabelFont || 'body';
  for (let i = 0; i < pairs.length; i += 2) {
    const a = pairs[i], b = pairs[i + 1] || ['', ''];
    const alt = (i / 2) % 2;
    let L, V;
    if (S.info === 'lines') { const bb = { top: NOB, left: NOB, right: NOB, bottom: bdr(col('line'), 4) }; L = { color: col('subtext'), borders: bb }; V = { color: '595959', borders: bb }; }
    else if (S.info === 'dark') { L = { fill: col('ink'), color: 'FFFFFF', bold: true, bc: 'FFFFFF' }; V = { fill: col('wash'), color: '595959', bc: 'FFFFFF' }; }
    else if (S.info === 'boxed') { L = { fill: col('accent'), color: '111111', bold: true, borders: allB('111111', 10) }; V = { color: '595959', borders: allB('111111', 10) }; }
    else { L = { fill: alt ? col('soft') : col('wash'), color: col('head'), bc: 'FFFFFF' }; V = { fill: col('wash'), color: '595959', bc: 'FFFFFF' }; if (T.paper !== 'FFFFFF') V.fill = 'FFFFFF'; }
    rows.push(new TableRow({ height: { value: 440, rule: HeightRule.ATLEAST }, children: [
      cell(a[0], w[0], { ...L, size: 18, fontRole: lf }), cell(a[1], w[1], { ...V, size: 18 }),
      cell(b[0] || '', w[2], { ...L, size: 18, fontRole: lf }), cell(b[1], w[3], { ...V, size: 18 })] }));
  }
  return new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: w, rows, layout: TableLayoutType.FIXED });
}

// boxed field (assessor signature etc.)
function box(title, lineLabels, w = TW, minH) {
  const kids = [new Paragraph({ spacing: { after: 80 }, children: [r(title, { bold: true, color: col('head'), size: 20 })] })];
  if (HAND) lineLabels.forEach(l => kids.push(leaderLine(w - 400, 205, l)));
  else { lineLabels.filter(Boolean).forEach(l => kids.push(new Paragraph({ spacing: { before: 120 }, children: [r(l, { size: 19, color: C.grey })] }))); kids.push(new Paragraph({ spacing: { before: Math.max(1, lineLabels.length) * 320 }, children: [] })); }
  const sig = S.sig || 'box';
  const borders = sig === 'double' ? allB(col('accent'), 6, BorderStyle.DOUBLE) : sig === 'top' ? { top: bdr(col('ink'), 16), left: NOB, right: NOB, bottom: NOB }
    : sig === 'thick' ? allB('111111', 24) : allB(col('mid'), 8);
  return new Table({ width: { size: w, type: WidthType.DXA }, columnWidths: [w], layout: TableLayoutType.FIXED,
    rows: [new TableRow({ height: minH ? { value: minH, rule: HeightRule.ATLEAST } : undefined, children: [new TableCell({ width: { size: w, type: WidthType.DXA }, borders,
      shading: T.paper !== 'FFFFFF' ? { type: ShadingType.CLEAR, fill: 'FFFFFF', color: 'auto' } : undefined,
      margins: { top: 120, bottom: 160, left: sig === 'top' ? 0 : 180, right: 180 }, children: kids })] })] });
}

function boxes2(a, b) {
  const w = TW / 2;
  const mk = (spec) => {
    const kids = [new Paragraph({ spacing: { after: 40 }, children: [r(spec.title, { bold: true, color: col('head'), size: 20 })] })];
    if (spec.note) kids.push(new Paragraph({ spacing: { after: 80 }, children: [r(spec.note, { italics: true, color: C.grey, size: 17 })] }));
    (spec.parts || [{ label: '', n: spec.n || 6 }]).forEach(p => {
      if (p.label) kids.push(new Paragraph({ spacing: { before: 120, after: 0 }, children: [r(p.label, { bold: true, size: 19, color: col('subtext') })] }));
      if (HAND) for (let i = 0; i < p.n; i++) kids.push(leaderLine(w - 340, 170)); else kids.push(new Paragraph({ spacing: { before: p.n * 300 }, children: [] }));
    });
    return new TableCell({ width: { size: w, type: WidthType.DXA }, borders: allB(col('mid'), 8), margins: { top: 120, bottom: 160, left: 160, right: 160 }, verticalAlign: VerticalAlign.TOP, children: kids });
  };
  return new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: [w, w], layout: TableLayoutType.FIXED, rows: [new TableRow({ children: [mk(a), mk(b)] })] });
}

function rating(items, scale) {
  const w = [4, ...scale.map(() => 1.12)];
  return table(w, ['', ...scale], items.map(i => [i, ...scale.map(() => '')]), { rowH: 340, headAlign: AlignmentType.CENTER, checks: scale.map((_, k) => k + 1) });
}

module.exports = { typeBox, tick, onFill, T, K, S, CONF, FONTS, PRINT, PAGE, MARGIN, TW, HAND, ALIGN, AL, CHECK, col, hp, caps, rich, D, C, r, P, body, brk, lb, bl, bls,
  bar, sub, lines, writeLine, formTitle, cell, table, info, gap, box, boxes2, rating, allB, bdr, NOB };
