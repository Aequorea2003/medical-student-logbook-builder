// How to place a student's FINISHED case into the logbook in the logbook's design.
// The student writes the case; Claude only transfers it into these helpers (fixing typos if asked).
// Reference it from config.json as {"type": "custom", "module": "my_case.js", "fn": "build"}.
const L = require(process.env.LOGBOOK_LIB || './lib');
const { bar, sub, body, bls, table, info, gap, box, formTitle } = L;
function build() {
  return [
    ...formTitle('Patient Assessment Form', 'Full Patient Assessment · Dermatology'),
    info([['Date of assessment', ''], ['Hospital / Location', ''], ['Setting', 'Out-patient'], ['Patient file No.', ''], ['Patient', 'Pt F · Female · __ years']]),
    ...bar('History and Examination'),
    sub('Chief Complaint'), ...bls(['(student text)']),
    sub('History of Present Illness'), body('(student text)'),
    ...bar('Initial Working Diagnoses', 'Diagnostic approach: VITAMIN CDEF'),
    table([1500, 2300, 2900, 2938], ['Category', 'Diagnosis considered', 'What to look for', 'In this patient'], [['V · Vascular', '', '', '']], { firstBold: true, firstFill: true }),
    gap(200), box("Tutor's Name and Signature", ['Attending / Supervising Physician:', 'Signature & Stamp:']),
  ];
}
module.exports = { build };
