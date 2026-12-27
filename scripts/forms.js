// Generic form builders. This skill ships NO university forms.
// Each student's official forms are rebuilt at run time from THEIR OWN logbook file, using form specs (see buildForm).
const L = require('./lib');
const { D, r, P, body, bar, sub, lines, table, info, gap, box, boxes2, rating, formTitle, cell, TW, C, allB, col, CHECK, tick } = L;
const sc = (ws) => { const t = ws.reduce((a, b) => a + b, 0); return ws.map(x => Math.round(x * TW / t)); };
const { Paragraph, Table, TableRow, TableCell, WidthType, TableLayoutType, VerticalAlign, AlignmentType, ShadingType, HeightRule, BorderStyle } = D;

const studentClose = () => [gap(240), box('Action Plan (to be completed by the student)', ['', '', '', '']), gap(200), box('Assessor’s name, stamp and signature', ['', ''])];

// ---------- checklist table: [ 'Group heading', ['Domain', ['step', 'step', '~sub-step']] ] ----------
function checklist(rows) {
  const w = sc([2100, 6938, 600]);
  const tr = [new TableRow({ tableHeader: true, children: [cell('Domain', w[0], { bold: true, color: C.navy, fill: C.tint, size: 18 }), cell('Steps', w[1], { bold: true, color: C.navy, fill: C.tint, size: 18 }), cell('✓', w[2], { bold: true, color: C.navy, fill: C.tint, size: 18, align: AlignmentType.CENTER })] })];
  rows.forEach(row => {
    if (typeof row === 'string') { // group heading row
      tr.push(new TableRow({ cantSplit: true, children: [new TableCell({ columnSpan: 3, width: { size: TW, type: WidthType.DXA }, borders: allB(C.line), shading: { type: ShadingType.CLEAR, fill: C.tint2, color: 'auto' }, margins: { top: 50, bottom: 50, left: 100, right: 100 },
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [r(row, { bold: true, color: C.blue, size: 19 })] })] })] }));
      return;
    }
    const [d, items] = row;
    const ps = items.map(i => new Paragraph({ numbering: i.startsWith('~') ? undefined : { reference: 'chk', level: 0 }, indent: i.startsWith('~') ? { left: 640 } : undefined, spacing: { after: 20, line: 240 }, children: [r(i.replace(/^~/, '– '), { size: 18 })] }));
    tr.push(new TableRow({ cantSplit: true, children: [cell(d, w[0], { bold: true, color: C.navy, size: 18, v: VerticalAlign.TOP, fill: C.tint2 }), cell(ps, w[1], { v: VerticalAlign.TOP }), cell('', w[2], { glyph: CHECK, align: AlignmentType.CENTER })] }));
  });
  return new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: w, rows: tr, layout: TableLayoutType.FIXED });
}


// ---------- numbered steps with Done / Partially / Not done: [ ['1', 'text' | ['line', '- bullet']], ['I', 'Group', true] ] ----------
function steps(rows) {
  const w = sc([650, 6100, 960, 960, 960]);
  const hdr = new TableRow({ tableHeader: true, children: ['No.', 'Steps', 'Done', 'Partially done', 'Not done'].map((h, i) => cell(h, w[i], { bold: true, color: C.navy, fill: C.tint, size: 17, align: i === 1 ? undefined : AlignmentType.CENTER })) });
  const tr = [hdr];
  rows.forEach(([n, content, grp]) => {
    const kids = (Array.isArray(content) ? content : [content]).map((t, k) => new Paragraph({ spacing: { after: 20, line: 240 },
      numbering: t.startsWith('-') ? { reference: 'chk', level: 0 } : undefined, children: [r(t.replace(/^- ?/, ''), { size: 18, bold: grp && k === 0, color: grp && k === 0 ? C.navy : undefined })] }));
    tr.push(new TableRow({ cantSplit: true, children: [cell(n, w[0], { align: AlignmentType.CENTER, bold: grp, color: C.navy, size: 18, fill: grp ? C.tint2 : undefined }), cell(kids, w[1], { v: VerticalAlign.TOP, fill: grp ? C.tint2 : undefined }),
      ...[2, 3, 4].map(k => cell('', w[k], { fill: grp ? C.tint2 : undefined, glyph: grp ? undefined : CHECK, align: AlignmentType.CENTER }))] }));
  });
  return new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: w, rows: tr, layout: TableLayoutType.FIXED });
}

// ---------- build any form from a JSON spec ----------
// spec = { title, subtitle, note, info: [[label, value], ...], blocks: [
//   {heading: 'Text', sub: 'optional italic line'} | {subheading: 'Text'} | {text: 'paragraph'} | {lines: 3}
//   {checklist: [...]} | {steps: [...]} | {rating: ['attribute', ...], scale: ['1 = ...', ...]}
//   {table: {widths: [..], head: [..], rows: [[..]]}} | {box: 'Title', lines: 2} | {studentClose: true} ] }
function buildForm(spec) {
  const out = [...formTitle(spec.title || '', spec.subtitle)];
  if (spec.note) out.push(P([r(spec.note, { italics: true, color: C.grey, size: 19 })], { alignment: L.ALIGN === 'left' ? AlignmentType.LEFT : AlignmentType.CENTER, spacing: { after: 160 } }));
  if (spec.info) out.push(info(spec.info), gap(160));
  (spec.blocks || []).forEach(b => {
    if (b.heading) out.push(...bar(b.heading, b.sub));
    else if (b.subheading) out.push(sub(b.subheading));
    else if (b.text) out.push(body(b.text));
    else if (b.lines) out.push(...lines(b.lines));
    else if (b.checklist) out.push(checklist(b.checklist), gap(160));
    else if (b.steps) out.push(steps(b.steps), gap(160));
    else if (b.rating) out.push(rating(b.rating, b.scale || ['1', '2', '3', '4', '5']), gap(160));
    else if (b.table) out.push(table(b.table.widths, b.table.head, b.table.rows, { firstBold: true, firstFill: true, rowH: b.table.rowH }), gap(160));
    else if (b.box) out.push(gap(160), box(b.box, Array.from({ length: b.lines || 2 }, () => '')));
    else if (b.studentClose) out.push(...studentClose());
  });
  return out;
}

// ---------- weekly attendance grid (landscape). Columns come from config: duties = ['Morning report', 'Ward round', ...] ----------
function attendance(opts = {}) {
  const duties = opts.duties || ['Morning report', 'Ward round', 'Clinic', 'Signature'];
  const days = opts.days || ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
  const nW = opts.weeks || 5, base = opts.start ? new Date(opts.start + 'T00:00:00') : null;
  const fmt = (d) => { if (!base) return ''; const dt = new Date(base); dt.setDate(base.getDate() + d); return `${dt.getDate()}/${dt.getMonth() + 1}`; };
  const tot = L.PAGE.height > L.PAGE.width ? 16838 - 1440 : L.PAGE.width - 1440, fixed = [1300, 900], comment = 2600;
  const each = Math.floor((tot - fixed[0] - fixed[1] - comment) / duties.length);
  const w = [...fixed, ...duties.map(() => each), tot - fixed[0] - fixed[1] - comment - each * duties.length + comment];
  const hc = (t, i) => new TableCell({ width: { size: w[i], type: WidthType.DXA }, borders: allB(col('line')), shading: { type: ShadingType.CLEAR, fill: C.tint, color: 'auto' }, verticalAlign: VerticalAlign.CENTER,
    margins: { top: 40, bottom: 40, left: 40, right: 40 }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [r(t, { bold: true, color: C.navy, size: 17 })] })] });
  const bc = (i, kids, o = {}) => new TableCell({ width: { size: w[i], type: WidthType.DXA }, borders: allB(col('line')), verticalAlign: VerticalAlign.CENTER, margins: { top: 10, bottom: 10, left: 60, right: 40 },
    shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, rowSpan: o.rowSpan, children: [new Paragraph({ children: kids || [] })] });
  const rows = [new TableRow({ tableHeader: true, children: ['Day', 'Date', ...duties, 'Comment'].map((t, i) => hc(t, i)) })];
  for (let wk = 0; wk < nW; wk++) {
    if (wk) rows.push(new TableRow({ height: { value: 130, rule: HeightRule.EXACT }, children: w.map((_, i) => bc(i, [], { fill: C.tint })) }));
    days.forEach((day, k) => {
      const cells = [bc(0, [r(day, { size: 17, bold: true, color: C.navy })]), bc(1, [r(fmt(wk * 7 + k), { size: 17 })])];
      duties.forEach((_, j) => cells.push(bc(2 + j)));
      if (k === 0) cells.push(bc(w.length - 1, [], { rowSpan: days.length }));
      rows.push(new TableRow({ height: { value: 280, rule: HeightRule.EXACT }, children: cells }));
    });
  }
  return { el: [
    new Paragraph({ alignment: L.ALIGN === 'left' ? AlignmentType.LEFT : AlignmentType.CENTER, spacing: { after: 200 }, children: [r(opts.title || 'Weekly Attendance Sheet', { color: C.navy, size: L.hp(L.S.titleSize || 28), bold: !!L.S.titleBold, fontRole: 'heading' })] }),
    new Table({ width: { size: tot, type: WidthType.DXA }, columnWidths: w, rows, layout: TableLayoutType.FIXED })] };
}

// ---------- signature tracker ----------
function tracker(items) {
  const w = [600, 3838, 2000, 1500, 1700];
  return [
    ...formTitle('Signature Tracker', 'Tick each form once it is signed'),
    table(w, ['No.', 'Form', 'Signed by', 'Date', 'Done ✓'], (items || []).map((it, i) => [String(i + 1), it.form, it.who || '', '', '']), { rowH: 420, checks: [4] }),
  ];
}

// ---------- Log of Patients (a normal section of the logbook; rows stay EMPTY for the student) ----------
// item: { "type": "lop", "rows": 30, "areas": [["Internal Medicine", 15, "IM"], ["Infectious Disease", 10, "ID"]],
//         "columns": ["No.", "Date", ...], "title": "Log of Patients" }   areas are optional (one soft colour each)
function logOfPatients(it = {}) {
  const T = L.T;
  const areas = (it.areas || []).map((a, i) => ({ name: a[0], n: +a[1] || 0, key: a[2] || a[0] }));
  const total = it.rows || areas.reduce((s, a) => s + a.n, 0) || 30;
  const mix = (h, t) => { const n = parseInt(h, 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (255 - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase(); };
  const fillOf = (i) => mix(col('set' + (i % 5)), T.palette.type === 'pastel' ? 0.35 : 0.8);
  const rowArea = []; areas.forEach((a, i) => { for (let k = 0; k < a.n; k++) rowArea.push(i); });
  const cols = it.columns || ['No.', 'Date', 'Location', 'Patient', 'File No.', 'CC / Diagnosis', 'Management', 'Learning point'];
  const base = [520, 760, 1100, 1450, 1080, 2000, 2050, 1500].slice(0, cols.length);
  while (base.length < cols.length) base.push(1400);
  const tw = L.TW + 1000;   // the Log of Patients uses narrower side margins (set in build.js)
  const w = base.map(x => Math.round(x * tw / base.reduce((a, b) => a + b, 0)));
  const B = { style: D.BorderStyle.SINGLE, size: 6, color: 'FFFFFF' }; const bd = { top: B, bottom: B, left: B, right: B };
  const c = (t, i, fill, o = {}) => new TableCell({ width: { size: w[i], type: WidthType.DXA }, borders: bd, verticalAlign: VerticalAlign.CENTER, margins: { top: 60, bottom: 60, left: 70, right: 70 },
    shading: { type: ShadingType.CLEAR, fill, color: 'auto' }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [r(t, { size: o.size || 18, color: o.color || '262626', bold: o.bold })] })] });
  const head = col('head');
  const hrow = () => new TableRow({ tableHeader: true, height: { value: 540, rule: HeightRule.ATLEAST }, children: cols.map((h, i) => c(h, i, head, { color: L.onFill(head), bold: true })) });
  const rows = Array.from({ length: total }, (_, k) => { const f = rowArea[k] !== undefined ? fillOf(rowArea[k]) : (k % 2 ? col('wash') : 'FFFFFF');
    return new TableRow({ cantSplit: true, height: { value: L.HAND ? 1250 : 900, rule: HeightRule.ATLEAST }, children: cols.map((_, i) => c(i ? '' : String(k + 1), i, f, { color: head })) }); });
  const per = it.perPage || (L.HAND ? 10 : 14), out = [...formTitle(it.title || 'Log of Patients', it.subtitle)];
  for (let s = 0; s < total; s += per) {
    if (s) out.push(new Paragraph({ pageBreakBefore: true, spacing: { after: 0 }, children: [] }));
    out.push(new Table({ width: { size: tw, type: WidthType.DXA }, columnWidths: w, rows: [hrow(), ...rows.slice(s, s + per)], layout: TableLayoutType.FIXED }));
  }
  if (areas.length) {
    const lw = Math.round(tw / areas.length);
    out.push(gap(160), new Table({ width: { size: lw * areas.length, type: WidthType.DXA }, columnWidths: areas.map(() => lw), layout: TableLayoutType.FIXED,
      rows: [new TableRow({ height: { value: 440, rule: HeightRule.ATLEAST }, children: areas.map((a, i) => new TableCell({ width: { size: lw, type: WidthType.DXA }, borders: bd, verticalAlign: VerticalAlign.CENTER,
        shading: { type: ShadingType.CLEAR, fill: fillOf(i), color: 'auto' }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [r(`${a.name} · ${a.n}`, { size: 18, color: head })] })] })) })] }));
  }
  return out;
}

// ---------- optional extra pages (item types in config "items") ----------
const EXTRAS = {
  contacts: (it) => [...formTitle(it.title || 'Contacts and Key Information'),
    info((it.fields || ['Supervisor', 'Ward / Unit', 'Hospital', 'Block dates', 'Phone', 'Email']).map(x => [x, ''])), gap(240),
    ...bar('Team'), table([3, 3, 3], ['Name', 'Role', 'Contact'], Array.from({ length: it.rows || 6 }, () => ['', '', '']), { rowH: 520 })],
  timetable: (it) => {
    const days = it.days || ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
    const weeks = it.weeks || L.CONF.weeks || 5;
    return [...formTitle(it.title || 'Rotation Timetable'), table([1.2, ...days.map(() => 2)], ['', ...days], Array.from({ length: weeks }, (_, i) => ['Week ' + (i + 1), ...days.map(() => '')]), { rowH: 1100, firstBold: true, firstFill: true })];
  },
  objectives: (it) => [...formTitle(it.title || 'Learning Objectives', it.subtitle),
    table([0.6, 8, 1.2], ['No.', 'Objective', 'Done'], (it.items || Array.from({ length: 12 }, () => '')).map((x, i) => [String(i + 1), x, '']), { rowH: 520, checks: [2], align: [AlignmentType.CENTER] })],
  reflection: (it) => [...formTitle(it.title || 'Reflection', it.subtitle), info([['Date', ''], ['Setting', '']]), gap(120),
    ...(it.prompts || ['What happened?', 'What did I learn?', 'What will I do differently next time?']).flatMap(q => [...bar(q), ...lines(it.lines || 5)])],
  notes: (it) => [...formTitle(it.title || 'Notes'), ...lines(it.lines || (L.HAND ? 26 : 34))],
  howto: (it) => [...formTitle(it.title || 'How to Use This Logbook'), ...L.bls(it.items || [
    'Fill in one section at a time and ask for each signature on the same day.',
    'Keep patients anonymous: write Pt F or Pt M, never names or ID numbers.',
    'Tick the boxes on each section page as you finish forms, so you always know what is left.',
    'Check the requirements card before your last week.'])],
};

module.exports = { logOfPatients, buildForm, checklist, steps, attendance, tracker, studentClose, EXTRAS };
