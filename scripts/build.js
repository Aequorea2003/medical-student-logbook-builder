// Usage: LOGBOOK_CONFIG=/abs/path/config.json [FONT=Bitter] [OUT=out.docx] node build.js
// Builds the full logbook .docx from config.json (see SKILL.md for the schema).
const fs = require('fs'), path = require('path');
const cfgPath = path.resolve(process.env.LOGBOOK_CONFIG || './config.json');
process.env.LOGBOOK_CONFIG = cfgPath;
const CFG = require(cfgPath);
const L = require('./lib'); const F = require('./forms'); 
const { D, C, r, COVER, STRIP } = L;
const { Document, Packer, Paragraph, ImageRun, AlignmentType, Footer, Header, LevelFormat, PageOrientation,
  HorizontalPositionRelativeFrom: HP, VerticalPositionRelativeFrom: VP, TextWrappingType } = D;

const A4 = { width: 11906, height: 16838 };
const M = { top: 1134, bottom: 1134, left: 1134, right: 1134, footer: 500 };
const float = (data, w, h) => new ImageRun({ type: 'png', data, transformation: { width: w, height: h },
  floating: { horizontalPosition: { relative: HP.PAGE, offset: 0 }, verticalPosition: { relative: VP.PAGE, offset: 0 }, behindDocument: true, allowOverlap: true, wrap: { type: TextWrappingType.NONE } } });
const emptyH = () => new Header({ children: [new Paragraph({ children: [] })] });
const emptyF = () => new Footer({ children: [new Paragraph({ children: [] })] });
const sections = [];
// content page: blue strip on FIRST page only, no footer anywhere
const content = (children, o = {}) => sections.push({
  properties: { titlePage: !o.nohead, page: { size: o.land ? { ...A4, orientation: PageOrientation.LANDSCAPE } : A4, margin: { header: 0, ...(o.margin || M) } } },
  headers: o.nohead ? { default: emptyH() } : { first: new Header({ children: [new Paragraph({ children: [float(STRIP, o.land ? 1123 : 794, 16)] })] }), default: emptyH() },
  footers: { first: emptyF(), default: emptyF() }, children });

// COVER — navy, everything centered
const AL = L.ALIGN === 'left' ? AlignmentType.LEFT : AlignmentType.CENTER;
const ind = L.ALIGN === 'left' ? { left: 700 } : undefined;
const cp = (sp, t, o) => new Paragraph({ alignment: AL, indent: ind, spacing: sp, children: [r(t, o)] });
content([
  new Paragraph({ children: [float(COVER, 794, 1123)] }),
  cp({ before: 4600, after: 0 }, CFG.coverKicker || '', { color: C.coverText, size: 40 }),
  cp({ after: 300 }, CFG.coverTitle || 'Logbook', { color: 'FFFFFF', size: 100 }),
  new Paragraph({ alignment: AL, indent: ind, spacing: { after: 2600 }, children: [new ImageRun({ type: 'png', data: STRIP, transformation: { width: 200, height: 6 } })] }),
  cp({ after: 40 }, 'Student', { color: C.coverText, size: 22 }), cp({ after: 320 }, CFG.studentName || '', { color: 'FFFFFF', size: 34 }),
  cp({ after: 40 }, 'University ID', { color: C.coverText, size: 22 }), cp({ after: 320 }, CFG.studentId || '', { color: 'FFFFFF', size: 34 }),
  ...(CFG.group ? [cp({ after: 40 }, 'Group', { color: C.coverText, size: 22 }), cp({ after: 320 }, CFG.group, { color: 'FFFFFF', size: 34 })] : []),
  cp({ after: 0 }, CFG.university || '', { color: C.coverSub, size: 22 }),
], { nohead: true });

// DIVIDER — tall strip, centered number + title + subtitle
const divider = (num, title, note, photo) => content([
  new Paragraph({ children: [float(STRIP, 794, 95)] }),
  ...(photo ? [new Paragraph({ alignment: AL, indent: ind, spacing: { before: 2600, after: 300 }, children: [new ImageRun({ type: photo.toLowerCase().endsWith('.png') ? 'png' : 'jpg', data: fs.readFileSync(path.resolve(path.dirname(cfgPath), photo)), transformation: { width: 300, height: 200 } })] })] : []),
  cp({ before: photo ? 200 : 4800, after: 120 }, num, { color: C.sky, size: 44 }),
  cp({ after: 200 }, title, { color: C.navy, size: 56 }),
  ...(note ? [cp({ after: 0 }, note, { color: C.blue, size: 24 })] : []),
], { nohead: true });

// FORM REGISTRY — one entry per form type usable in config "items"
const FORMS = {
  blank: () => [new Paragraph({ children: [] })],
  form: (it) => F.buildForm(it.spec || require(path.resolve(path.dirname(cfgPath), it.specFile))),   // any form, rebuilt from the student's own logbook
  tracker: (it) => F.tracker(it.items || CFG.tracker),
  custom: (it) => require(path.resolve(path.dirname(cfgPath), it.module))[it.fn || 'default'](),   // finished case written with lib.js helpers
};

(CFG.sections || []).forEach((s, i) => {
  if (s.divider !== false) divider(String(i + 1).padStart(2, '0'), s.title, s.subtitle, s.photo);
  (s.items || []).forEach(it => {
    if (it.type === 'attendance') content(F.attendance(it).el, { land: true, margin: { top: 700, bottom: 400, left: 720, right: 720 } });
    else content(FORMS[it.type](it));
  });
});

const doc = new Document({
  creator: CFG.studentName || '', title: (CFG.coverKicker || '') + ' Logbook',
  styles: { default: { document: { run: { font: process.env.FONT || CFG.font || 'Arial', size: 21, color: C.text } } } },
  numbering: { config: [
    { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { run: { color: C.sky }, paragraph: { indent: { left: 360, hanging: 240 } } } }] },
    { reference: 'chk', levels: [{ level: 0, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { run: { color: C.blue }, paragraph: { indent: { left: 300, hanging: 220 } } } }] }] },
  sections,
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(process.env.OUT || 'Logbook.docx', b); console.log('wrote', process.env.OUT || 'Logbook.docx'); });
