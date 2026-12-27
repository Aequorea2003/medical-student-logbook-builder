// Usage: LOGBOOK_CONFIG=/abs/path/config.json [OUT=out.docx] [TOC_PAGES=pages.json] node build.js
// Run prepare.py first (make_pdf.sh does both). Builds the whole logbook .docx from config.json + build/theme.json.
const fs = require('fs'), path = require('path');
process.env.LOGBOOK_LIB = process.env.LOGBOOK_LIB || require.resolve('./lib');   // finished-case modules load the same helpers
const L = require('./lib'); const F = require('./forms');
const { D, T, CONF, FONTS, PRINT, PAGE, MARGIN, TW, col, hp, caps, r, CHECK } = L;
const { Document, Packer, Paragraph, TextRun, ImageRun, AlignmentType, Footer, Header, LevelFormat, PageOrientation, PageNumber,
  HorizontalPositionRelativeFrom: HP, VerticalPositionRelativeFrom: VP, TextWrappingType, FrameAnchorType, LineRuleType, SectionType, BorderStyle } = D;
const cfgPath = path.resolve(process.env.LOGBOOK_CONFIG || './config.json');
const base = path.dirname(cfgPath);
const SX = T.size.w / 794, SY = T.size.h / 1123;
const ON_PHOTO = T.coverOnPhoto;
const TOC = process.env.TOC_PAGES && fs.existsSync(process.env.TOC_PAGES) ? JSON.parse(fs.readFileSync(process.env.TOC_PAGES, 'utf8')) : null;

// ---------- pictures ----------
const img = (file) => fs.readFileSync(file);
const floatImg = (file, x, y, w, h, behind = true) => new ImageRun({ type: 'png', data: img(file), transformation: { width: Math.round(w), height: Math.round(h) },
  floating: { horizontalPosition: { relative: HP.PAGE, offset: Math.round(x * 9525) }, verticalPosition: { relative: VP.PAGE, offset: Math.round(y * 9525) },
    behindDocument: behind, allowOverlap: true, wrap: { type: TextWrappingType.NONE } } });
const fullPage = (file) => floatImg(file, 0, 0, T.size.w, T.size.h);
const logoRun = (l) => new ImageRun({ type: l.path.toLowerCase().endsWith('.png') ? 'png' : 'jpg', data: img(l.path), transformation: { width: Math.round(l.w), height: Math.round(l.h) },
  floating: { horizontalPosition: { relative: HP.PAGE, offset: Math.round(l.x * 9525) }, verticalPosition: { relative: VP.PAGE, offset: Math.round(l.y * 9525) }, allowOverlap: true, wrap: { type: TextWrappingType.NONE } } });

const lum = (h) => { const n = parseInt(h, 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// ---------- text placed at exact spots (cover, dividers, header labels) ----------
function fill(t, f) {
  return String(t).split('\n').map(line => line.split(' · ').map(seg => {
    const keys = [...seg.matchAll(/{(\w+)}/g)].map(m => m[1]).filter(k => k !== 'boxes');
    if (keys.some(k => !String(f[k] ?? '').trim())) return null;
    return seg.replace(/{(\w+)}/g, (m, k) => (k === 'boxes' ? m : String(f[k] ?? '')));
  }).filter(Boolean).join(' · ')).filter(Boolean).join('\n');
}
function placed(el, f, o = {}) {
  if (el.if && !f[el.if]) return null;
  let t = fill(el.t, f);
  if (!t) return null;
  if (el.lower) t = t.toLowerCase();
  if (el.caps) t = t.toUpperCase();
  if (el.stack) t = stack(t);
  const size = el.size || 16;
  let color = col(el.color || 'ink');
  if (o.onPhoto) color = ['grey', 'grey2', 'subtext', 'soft'].includes(el.color) ? 'EEEEEE' : 'FFFFFF';
  else if (o.bg && contrast(color, o.bg) < 2.2) color = contrast('FFFFFF', o.bg) > contrast(col('ink'), o.bg) ? 'FFFFFF' : col('ink');  // never unreadable
  const role = el.font || (size >= 30 ? 'heading' : 'body');
  const runOpts = { size: hp(size), color, bold: !!el.bold, italics: !!el.italic, characterSpacing: el.ls ? Math.round(el.ls * 15) : undefined, font: FONTS[role] || FONTS.body };
  const lines = t.split('\n');
  const kids = [];
  lines.forEach((ln, i) => {
    const parts = ln.split('{boxes}');
    parts.forEach((pt, k) => {
      if (pt) kids.push(new TextRun({ text: pt, ...runOpts, break: i && !k && kids.length ? 1 : undefined }));
      else if (i && !k) kids.push(new TextRun({ text: '', break: 1 }));
      if (k < parts.length - 1) if (+f.need <= 12) kids.push(new TextRun({ text: Array(+f.need || 0).fill(CHECK).join(' '), ...runOpts, characterSpacing: undefined, color: o.onPhoto ? 'FFFFFF' : col(el.boxColor || el.color) }));
    });
  });
  const lh = (el.line || 1.18);
  const x = (el.x || 0) * SX, y = (el.y || 0) * SY, w = (el.w || 600) * SX;
  return new Paragraph({
    frame: { type: 'absolute', position: { x: Math.round(x * 15), y: Math.round(y * 15) }, width: Math.round(w * 15), height: Math.round(lines.length * size * lh * 15 + 60),
      anchor: { horizontal: FrameAnchorType.PAGE, vertical: FrameAnchorType.PAGE }, rule: 'atLeast', wrap: D.FrameWrap.THROUGH },
    alignment: { center: AlignmentType.CENTER, right: AlignmentType.RIGHT }[el.align] || AlignmentType.LEFT,
    spacing: { before: 0, after: 0, line: Math.round(240 * lh), lineRule: LineRuleType.AUTO }, children: kids });
}
// split a title onto two lines at the space nearest the middle ("Logbook" -> "Log / book")
function stack(t) {
  if (t.includes('\n')) return t;
  if (!t.includes(' ')) return /^logbook$/i.test(t) ? t.slice(0, 3) + '\n' + t.slice(3) : t;
  const sp = [...t.matchAll(/ /g)].map(m => m.index); const mid = t.length / 2;
  const at = sp.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a));
  return t.slice(0, at) + '\n' + t.slice(at + 1);
}
// header labels: plain paragraphs with tab stops (text frames inside headers are not placed reliably)
function headerText(els, f, leftM = MARGIN.left) {
  const items = (els || []).map(el => ({ el, t: fill(el.t, f) })).filter(x => x.t).map(x => ({ ...x, t: (x.el.pre || '') + x.t + (x.el.post || '') }));
  if (!items.length) return [];
  const groups = [];
  items.sort((a, b) => a.el.y - b.el.y).forEach(it => { const g = groups.find(g => Math.abs(g.y - it.el.y) < 6); g ? g.items.push(it) : groups.push({ y: it.el.y, items: [it] }); });
  let used = 0; const out = [];
  groups.forEach(g => {
    g.items.sort((a, b) => a.el.x - b.el.x);
    const first = g.items[0].el, left = Math.round(first.x * SX * 15);
    const stops = [], runs = [];
    g.items.forEach((it, k) => {
      const el = it.el, size = el.size || 13;
      const o = { size: hp(size), color: col(el.color || 'ink'), bold: !!el.bold, italics: !!el.italic, characterSpacing: el.ls ? Math.round(el.ls * 15) : undefined, font: FONTS[el.font || 'body'] };
      let pos = null;
      if (el.align === 'right') pos = { type: D.TabStopType.RIGHT, position: Math.round((el.x + el.w) * SX * 15) - left };
      else if (el.align === 'center') pos = { type: D.TabStopType.CENTER, position: Math.round((el.x + el.w / 2) * SX * 15) - left };
      else if (k) pos = { type: D.TabStopType.LEFT, position: Math.round(el.x * SX * 15) - left };
      if (pos) { stops.push(pos); runs.push(new TextRun({ text: '\t', ...o })); }
      runs.push(new TextRun({ text: el.caps ? it.t.toUpperCase() : it.t, ...o }));
    });
    const before = Math.max(0, Math.round(g.y * 15) - used);
    out.push(new Paragraph({ indent: { left: left - leftM }, tabStops: stops, spacing: { before, after: 0, line: 240 }, children: runs }));
    used += before + Math.round((g.items[0].el.size || 13) * 1.25 * 15);
  });
  return out;
}
const placeAll = (els, f, o) => (els || []).map(e => placed(e, f, o)).filter(Boolean);

// ---------- page sections ----------
const sections = [];
// docx swaps width and height itself for landscape, so always pass portrait sizes
const pageProps = (land, extra = {}) => ({ size: { width: 11906, height: 16838, orientation: land ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT }, margin: { ...MARGIN, header: 0, footer: 560 }, ...extra });
const empty = () => new Header({ children: [new Paragraph({ children: [] })] });
const emptyF = () => new Footer({ children: [new Paragraph({ children: [] })] });
let firstContent = true;

const PN = { position: T.style.form.pageNumber || 'center', format: T.style.form.pageFormat || 'plain', dividers: false, ...(CONF.pageNumbers || {}) };
if (CONF.pageNumbers === false) PN.position = 'none';
function pnRuns() {
  const o = { size: 18, color: col('grey'), italics: !!T.style.form.pageItalic, font: FONTS[T.style.form.pageFont || 'body'] };
  const cur = new TextRun({ children: [PageNumber.CURRENT], ...o });
  if (PN.format === 'page') return [new TextRun({ text: 'Page ', ...o }), cur];
  if (PN.format === 'of') return [cur, new TextRun({ text: ' / ', ...o }), new TextRun({ children: [PageNumber.TOTAL_PAGES], ...o })];
  if (PN.format === 'dashes') return [new TextRun({ text: '– ', ...o }), cur, new TextRun({ text: ' –', ...o })];
  return [cur];
}
function footers() {
  const pos = PN.position;
  if (pos === 'none' || pos === 'top-right') return { default: emptyF() };
  const al = { center: AlignmentType.CENTER, right: AlignmentType.RIGHT, left: AlignmentType.LEFT, outer: AlignmentType.RIGHT }[pos] || AlignmentType.CENTER;
  const f = (a) => new Footer({ children: [new Paragraph({ alignment: a, children: pnRuns() })] });
  if (pos === 'outer' && PRINT.doubleSided) return { default: f(AlignmentType.RIGHT), even: f(AlignmentType.LEFT) };
  return { default: f(al) };
}

// header for content pages: paper + header art (+ label text). First page of each form, or every page for running headers.
function headerFor(ctx, land, leftM) {
  const kids = [];
  if (land && T.assets.paperLand) kids.push(floatImg(T.assets.paperLand, 0, 0, 1123, 794));
  else if (T.assets.paper && !T.assets.paperFirst) kids.push(fullPage(T.assets.paper));
  let art = T.assets.header && !land ? floatImg(T.assets.header, 0, 0, T.size.w, T.header.h < 1000 ? T.header.h : T.size.h) : null;
  if (T.assets.paperFirst && !land) {   // paper and header art are one picture, so they never cover each other
    const plain = fullPage(T.assets.paper), withArt = fullPage(T.assets.paperFirst);
    const label = headerText(T.header.text, { ...T.fields, ...ctx }, leftM);
    const mk2 = (a) => new Header({ children: [new Paragraph({ spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT }, children: [a ? withArt : plain] }), ...(a ? label : [])] });
    return { first: mk2(true), default: mk2(!!T.header.every) };
  }
  const label = headerText(T.header.text, { ...T.fields, ...ctx }, leftM);
  const top = PN.position === 'top-right' ? [new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 400 }, children: pnRuns() })] : [];
  const mk = (withArt) => new Header({ children: [new Paragraph({ spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT }, children: [...kids, ...(withArt && art ? [art] : [])] }), ...(withArt ? label : []), ...top] });
  const every = !!T.header.every;
  return { first: mk(true), default: mk(every) };
}
// space under the header art so text starts below it
const topMargin = () => Math.max(MARGIN.top, Math.round(((T.header.h || 0) < 1000 ? (T.header.h || 0) + 30 : 0) * 15));

function content(children, ctx = {}, o = {}) {
  const land = !!o.land || T.size.landscape;
  sections.push({
    properties: { titlePage: true, type: o.oddPage ? SectionType.ODD_PAGE : undefined,
      page: { ...pageProps(land, o.margin ? { margin: { ...o.margin, header: 0, footer: 400 } } : { margin: { ...MARGIN, top: topMargin(), header: 0, footer: 560 } }),
        pageNumbers: firstContent ? { start: 1 } : undefined } },
    headers: o.nohead ? { default: empty() } : headerFor(ctx, land, o.margin ? o.margin.left : MARGIN.left),
    footers: o.nofoot ? { default: emptyF() } : (() => { const ft = footers(); return { first: ft.default, ...ft }; })(),
    children });
  firstContent = false;
}
function artPage(image, children, o = {}) {   // cover / divider / back cover: picture behind, text on top, no header or footer
  sections.push({ properties: { type: o.oddPage ? SectionType.ODD_PAGE : undefined, page: pageProps(T.size.landscape, { margin: { top: 0, bottom: 0, left: 0, right: 0, header: 0, footer: 0 } }) },
    headers: { default: empty() }, footers: { default: o.pn ? footers().default : emptyF() },
    children: [new Paragraph({ children: [fullPage(image), ...(o.logos || []).map(logoRun)] }), ...children] });
}

// ---------- cover ----------
artPage(T.assets.cover, placeAll(T.style.cover.text, { ...T.fields }, { onPhoto: ON_PHOTO, bg: T.style.cover.bg || T.inkSaver ? T.coverBg : null }), { logos: T.logos });

// ---------- contents ----------
const contentsStyle = CONF.contents === true ? 'list' : (CONF.contents || 'none');
if (contentsStyle !== 'none') {
  const rows = T.dividers.map((d, i) => {
    const row = [d.num || String(i + 1), d.title];
    if (contentsStyle === 'progress') row.push(d.need ? `${d.need}   ` + (+d.need <= 12 ? Array(+d.need).fill(CHECK).join(' ') : '') : '');
    if (contentsStyle === 'pages') row.push(TOC ? String(TOC[i] ?? '') : '');
    return row;
  });
  const head = contentsStyle === 'progress' ? ['', 'Section', 'Needed'] : contentsStyle === 'pages' ? ['', 'Section', 'Page'] : null;
  const w = contentsStyle === 'list' ? [1, 9] : [1, 6, 3];
  content([...L.formTitle(CONF.contentsTitle || 'Contents'), L.table(w, head, rows.map(r0 => contentsStyle === 'list' ? r0.slice(0, 2) : r0), { rowH: 480, align: [AlignmentType.CENTER, undefined, AlignmentType.RIGHT] })],
    { num: '', section: CONF.contentsTitle || 'Contents' });
}

// ---------- sections ----------
const ITEMS = {
  blank: () => [new Paragraph({ children: [] })],
  form: (it) => F.buildForm(it.spec || JSON.parse(fs.readFileSync(path.resolve(base, it.specFile), 'utf8'))),
  tracker: (it) => F.tracker(it.items || CONF.tracker),
  custom: (it) => require(path.resolve(base, it.module))[it.fn || 'default'](),
  ...F.EXTRAS,
};
let dIdx = 0;
(CONF.sections || []).forEach((s) => {
  let ctx = { num: '', section: s.title };
  if (s.divider !== false) {
    const d = T.dividers[dIdx++];
    ctx = { num: d.num, section: d.title };
    const f = { ...T.fields, num: d.num, section: d.title, subtitle: d.subtitle, need: d.need ? String(d.need) : '' };
    artPage(d.img, placeAll(T.style.divider.text, f, { bg: T.style.divider.bg || T.inkSaver ? T.dividerBg : null }), { oddPage: !!PRINT.doubleSided, pn: PN.dividers });
  }
  (s.items || []).forEach((it, k) => {
    const repeat = Math.max(1, it.copies || 1);
    for (let c = 0; c < repeat; c++) {
      if (it.type === 'attendance') content(F.attendance(it).el, ctx, { land: true, margin: { top: 700, bottom: 400, left: 720, right: 720 } });
      else if (it.type === 'lop') content(F.logOfPatients(it), ctx, { margin: { top: topMargin(), bottom: 900, left: MARGIN.left - 500, right: MARGIN.right - 500 } });
      else content(ITEMS[it.type](it), ctx);
    }
  });
});

// ---------- back cover ----------
if (CONF.backCover && T.assets.back) artPage(T.assets.back, placeAll([{ t: '{uni}', x: 60, y: 1040, w: 674, size: 13, color: 'grey', align: 'center' }], T.fields), { oddPage: false });

const doc = new Document({
  creator: CONF.studentName || '', title: (CONF.coverKicker || '') + ' Logbook',
  evenAndOddHeaderAndFooters: PN.position === 'outer' && !!PRINT.doubleSided,
  styles: { default: { document: { run: { font: FONTS.body, size: 21, color: '262626' } } } },
  numbering: { config: [
    { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { run: { color: col('mid') }, paragraph: { indent: { left: 360, hanging: 240 } } } }] },
    { reference: 'chk', levels: [{ level: 0, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { run: { color: col('subtext') }, paragraph: { indent: { left: 300, hanging: 220 } } } }] }] },
  sections,
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.env.OUT || 'Logbook.docx', b); console.log('wrote', process.env.OUT || 'Logbook.docx'); });
