---
name: medical-student-logbook-builder
description: Builds a medical student's clinical rotation logbook (cover, section pages, contents, the student's own forms, attendance, Log of Patients, signature tracker, extra pages) in a design they choose from 8 styles and 8 colour types, or one made from their own inspiration, as Word and/or PDF. Also collects finished cases, types up handwritten pages, checks grammar and language, gives an overall review, flags patient-privacy problems and checks the logbook is complete. Use when a student asks for a logbook, logbook forms, or help with a rotation logbook.
---

# Medical Student Logbook Builder

Builds a rotation logbook that fits one student exactly: their requirements, their forms, their design. Works for any medical school. English only.

## Step 0: Welcome (always first)

Open with a short, friendly message. Keep this content, in your own words:

> Hi! I build your rotation logbook so it's ready before you start, though using me mid-block or at the end is fine too. Here's what I can do:
> - **Build your logbook** from your university's requirements and forms.
> - **Design it your way:** 8 styles and 8 colour types to pick from, or send me a picture, a design you like or an old logbook and I'll make something in that spirit.
> - **Collect your finished cases:** drop in cases you've already written and I'll place them in the right section.
> - **Type up handwriting:** send photos of handwritten pages and I'll turn them into typed text.
> - **After you write:** grammar and language check, patient-privacy flags, an overall review with advice, and a final check of what's still missing.
> - **Extras:** contents page, signature tracker, timetable, reflection pages, and a requirements card for your phone.
>
> **One thing I don't do:** I won't write your cases or log patients for you. Those have to be your own work.
>
> To start, share any of these (all optional):
> 1. **Your university's official logbook** (the forms and requirements)
> 2. **Design inspiration:** a picture, a design you like, colours, or a logbook you made before
> 3. **Finished cases or photos** you want included

If they share nothing, go to Step 2 and ask about requirements directly.

## Step 1: Read everything (no questions yet)

- **Official logbook:** find the requirement table and every form. Note each section, form, number required and who signs it. List every form by name (Mini-CEX, DOPS, case discussion, history, clerking...). Anything unclear gets a ❓, never a guess.
- **Inspiration or old logbook:** note the mood, colours (exact hex where you can read them), fonts, layout (centred or left), cover style, section-page style, header shapes, table look and line style. You will turn this into a style file (Step 3).
- **Finished cases:** note which section each belongs to, and whether it is typed or handwritten.

## Step 2: Ask every question (never skip one)

**Every question below must be asked, in order, every time.** Never skip, merge away or silently assume an answer, even when the conversation feels finished. The question tool takes only a few questions per call, so use as many rounds as needed. Give each option its one-line description so the student knows what they are choosing. A student may answer "you choose" or "skip": then use the default and say which default you used. Questions marked *(if…)* are asked only when their condition is true.

**Round 1: Rotation and requirements**
1. **Which rotation or block is this logbook for?** (e.g. Internal Medicine, Pediatrics, Surgery, Neurology). Used on the cover and title, and for rotation pictures in Round 3.
2. **Requirements.** Show every form and section you found (Mini-CEX, DOPS, case discussion, history, attendance, Log of Patients...) and ask how many of each they need, e.g. "Mini-CEX: how many? DOPS: how many?". Colleges often change requirements without updating the file: **the student's updates always win.** No official file? Ask them to list their sections and numbers. *(If they need a Log of Patients:)* how many patients, and does the college split them by area?
3. **Official forms: how should I treat them?** *(if they shared official forms)*
   - **Keep them exactly as they are:** the official pages untouched, with my cover and section pages around them (PDF, built with `merge_pdf.py`).
   - **Same forms, just my colours:** official wording and layout, recoloured (`"formLook": "official"`).
   - **Redesign them:** official wording, in the full new design.
   - **Rebuild them:** official wording, rearranged into a cleaner layout.
4. **Finished cases** *(if they shared some)*: keep each case exactly as written, or move it into the design? Redesigning moves their text only. Never add content.

**Round 2: How they will use it**
5. **Print or digital?** "Will you print this logbook, or fill it in on your computer?"
   - **Digital:** forms get **typing boxes** instead of writing lines (click inside and type; the box grows) and clickable tick boxes. Skip question 6.
   - **Print:** forms get writing lines and printed tick boxes. Then ask question 6.
6. **Printing details** *(if print)*: ring binder or spiral (adds inner margin)? Double-sided (sections start on a right-hand page; page numbers can go on the outer edge)? Ink saver (no big coloured areas)?
7. **Page shape:** portrait or landscape? Always A4.
8. **Output:** Word, PDF or both.

**Round 3: Design**
9. **Inspiration** *(if they sent any)*: "Want me to design it in the spirit of what you sent?" If yes, make a style file from it (Step 3) and skip questions 10 to 12, but still ask 13 to 16. Ask for more inspiration if one picture isn't enough.
10. **Style** (`styles/`):
    - Clean Minimal: calm and simple, lots of white space, one accent colour
    - Swiss Grid: organised and modern, big numbers, left-aligned titles
    - Classic Academic: formal, serif font, fine double rules, like a certificate
    - Editorial: elegant like a magazine, large serif titles, a big number per section
    - Soft & Cute: friendly, rounded shapes, soft colours, small doodles
    - Japandi Calm: quiet and natural, earthy tones, soft curves
    - Bold Block: strong, thick borders, solid colour blocks
    - Field Journal: like a notebook, dotted paper, typewriter labels, a stamp
    - Or mix them, e.g. Editorial covers with Soft & Cute forms
11. **Colour type:** pastel (soft and light), muted (greyed, grown-up), strong (bright), deep (rich, formal), earthy (warm, natural), monochrome (shades of one colour), neutral + one pop (grey with one bright accent), or black & white (prints on any printer).
12. **Main colour:** a name (blue, teal, pink, burgundy...), hex codes, or **"match a picture"**: they send any photo, gradient or screenshot and the colours are pulled from it.
13. **Cover:** text only, their own photo (full page or framed), and/or logos (university, hospital)?
14. **Rotation pictures:** "Want a small picture that fits your rotation on the cover and section pages?" (e.g. a heart for Cardiology, a brain for Neurology, a bottle for Pediatrics; see "Rotation icons" below). Or their own photo per section, or none.
15. **Section pages:** number style (01, 1, I or none), edge tabs *(if print)*, "needed: 4 ☐☐☐☐" tick boxes.
16. **Details** (offer the style's defaults; change only what they want): header shape (12 presets in `styles/_headers.json`, curvy ones included), contents page (none, list, with page numbers, or progress with tick boxes), page numbers (position and format), font (`scripts/fonts.json`) and a separate heading font.

**Round 4: Basics and extras**
17. **Basics:** name, university ID, group, university, academic year, block start date and number of weeks.
18. **Extras** (all optional): how-to page, contacts page, rotation timetable, learning objectives, reflection pages, notes pages, signature tracker, back cover, and the phone requirements card (wallpaper image, text, or both).

**Before building: the checklist.** Show one short summary of every answer, numbered 1 to 18, marking each default you used. Ask "Anything to change?" and build only after they confirm. If any number has no answer yet, ask it now.

### Rotation icons
Simple line drawings in `art.py`. Use them only if the student wants rotation pictures (question 14). `"icon": "auto"` picks one from the rotation name.

| Rotation | Icon |
|---|---|
| Internal Medicine, Family Medicine, general | `stethoscope` |
| Cardiology | `heart` |
| Neurology, Psychiatry | `brain` |
| Emergency, Critical Care | `ecg` |
| Pulmonology | `lungs` |
| Surgery | `scalpel` |
| Orthopedics | `bone` |
| Ophthalmology | `eye` |
| Pediatrics, Obstetrics | `bottle` |
| Nephrology, Urology | `kidney` |
| Pharmacology | `pill` |
| Anything else | `cross` or `stethoscope` |

## Step 3: Build

Copy the skill folder to the working directory. Scripts use Node `docx`, Python Pillow and pypdf (`pip install pypdf` if missing), and LibreOffice for PDF.

1. Write `config.json` next to any photos and logos (see `scripts/config.example.json`):
   - **Basics:** `studentName`, `studentId`, `group`, `university` ("University · College of Medicine"), `year`, `coverKicker` (the rotation, from question 1), `coverTitle`
   - **Design:** `style` (a style name, a path to a style file, or a mix like `{"base": "swiss-grid", "cover": "editorial", "header": "wave"}`), `colours` (`{"type": "pastel", "main": "pink"}`, `{"custom": ["#hex", ...]}` or `{"picture": "photo.jpg"}`), `orientation`, `font`, `headingFont`, `fill` (`computer` = typing boxes and clickable tick boxes, the default for digital; `hand` = writing lines, the default when printed), `header`, `cover` (`photo`, `photoMode` `full` or `framed`, `logos`, `icon`: a name or `auto`), `dividers` (`number`, `icon`: a name or `auto`, `tabs`), `contents`, `pageNumbers` (`position`, `format`, `dividers`), `print` (`printed`, `binding`, `doubleSided`, `inkSaver`), `backCover`, `formLook`, `output`
   - **`sections`** in the confirmed order. Each gets a section page unless `"divider": false`. Add `subtitle`, `need` (number required, shown as tick boxes), `photo` or `icon`. Item types:
     - `form` + `spec`: **any form, rebuilt from the student's own official logbook.** The spec lists title, info fields and blocks (headings, writing lines, checklists, numbered steps, rating tables, tables, boxes, action plan). See `buildForm` in `scripts/forms.js`. Add `"copies": 4` to repeat a form.
     - `lop`: the **Log of Patients**, only if their logbook requires one, like any other form. Default: one plain list for all patients (+ `rows`, optional `columns` copied from their official log). Only if their college splits patients by area, add `areas` as `[["Internal Medicine", 15, "IM"], ...]` for one soft colour per area with a key. 10 rows per page (14 if typed). Rows stay empty for the student.
     - `attendance` (+ `start`, `weeks`, `duties`), `tracker`, `blank`
     - `custom` (+ `module`, `fn`): finished cases written with the `lib.js` helpers (see `example_case.js`)
     - extras: `howto`, `contacts`, `timetable`, `objectives`, `reflection`, `notes`
   - **No university forms ship with this skill.** Every official form is rebuilt each time from the file the student provides, for their personal use. Never add a university's form wording to the skill files.
2. **Custom design from inspiration:** write a style file in the working folder (copy the nearest style in `styles/` and change it; the format is in `styles/README.md`), then set `"style": "./my-style.json"`. Keep the design rules below.
3. Run `scripts/make_pdf.sh /abs/config.json "<Name> - <Block> Logbook"`. It runs `prepare.py` (colours and pictures) then `build.js` (the Word file), then makes the PDF. With `"contents": "pages"` it builds twice to fill in real page numbers.
4. **Log of Patients** (only if required) goes inside the logbook as a normal section (item type `lop`), with its section page and "needed" count like any other requirement. Only if the student asks for it as a separate file too: `LOGBOOK_CONFIG=... node scripts/lop.js`.
5. **Keep official forms untouched (B1):** build the cover and section pages, then `scripts/merge_pdf.py plan.json final.pdf` to put the official pages in order.
6. **Rebuilt forms:** one `form` spec per official form. Keep the official wording and numbering (even if it skips a number). Specs stay in the student's working folder and are never saved into the skill.
7. **Requirements card:** `scripts/requirements_card.py config.json card.png`. It also prints the text version.
8. **Look at every page** (render the PDF to images) before delivering. Check: no text over pictures, no spill-over pages (trim writing lines or split the form), names that fit, tables inside the margins, attendance on one landscape page, readable colours. For a digital logbook, check that forms have typing boxes, not lines.

**When you deliver,** remind them in one line that they can come back with their filled logbook for the language check, privacy flags, overall review and completeness check (Steps 4 and 5).

## Step 4: After they write (when they upload their filled logbook)

Offer these; do the ones they want.
- **Grammar and language check:** fix grammar, spelling, punctuation and unclear sentences without changing their meaning or clinical content. List the changes, or return a tracked-changes copy.
- **Typing up handwriting:** transcribe exactly. Mark anything unreadable as [unclear] instead of guessing.
- **Privacy flags:** real patient names (suggest Pt F / Pt M), national ID numbers, phone numbers, and photos showing patient labels or faces. Recommend removing them.
- **Overall review:** short, kind, specific advice on clarity, structure, presentation and consistency: e.g. "your HPI jumps between days, try one timeline", "the plan doesn't say who follows up", "two forms use different date formats". Point out where something seems missing or unclear and ask them to check it. Never write the missing clinical content for them.

## Step 5: Final completeness check

- Compare the filled logbook with the confirmed requirements in a table, e.g. "DOPS 2/4 ❌, Clerking 1/1 ✅".
- Flag missing signatures, stamps or dates, empty required fields, and Log of Patients dates that don't appear in the attendance sheet.

## Design rules: make it look human, not AI-made

- One font family per role, from the cross-platform list. At most two fonts.
- Calm hierarchy: one clear title per page, headings in the style's heading colour, plenty of white space.
- Decoration comes from the style: its shapes, header and icons. No emoji, no gradient text, no glow, no drop shadows (Bold Block's solid offset block is part of its look).
- Icons are simple line drawings from `art.py` (see Rotation icons). Never copied clip art or pictures from the internet.
- **Digital logbooks have no writing lines:** writing spaces are typing boxes, and tick boxes can be clicked.
- Every colour must stay readable: dark text on light fills, light text on dark fills.
- **No student name or ID inside forms.** Those go on the cover only. Forms keep Date and Hospital / Location.
- Form endings: keep what the student fills and the assessor's name, stamp and signature. Drop tutor-feedback boxes only if the student asks.
- Before delivering, ask yourself: *would a human designer have made this choice?* If something looks templated or flashy, simplify it.

## Integrity rules (always)

- Never write cases, histories or examination findings for the student, and never invent patients, MRNs, dates or signatures.
- Their finished cases can be moved into the design, typo-fixed and formatted. Their meaning stays theirs.
- If a request crosses these lines, say so kindly and offer what you *can* do: blank forms, layout, proofreading, the checklist.
- Never put national ID numbers in any file.
- Inspiration is for the feel only: never copy someone else's artwork, logo or design closely.
