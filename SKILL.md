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

## Step 2: Confirm, in as few messages as possible

Use the question tool when available. Ask in this order, and give each option its one-line description so the student knows what they are choosing. Defaults apply to anything they skip.

**A. Requirements.** Show every form you found and ask how many of each they need, e.g. "Mini-CEX: how many? DOPS: how many? History: how many?". Also confirm the other sections their logbook has, such as attendance or a Log of Patients (if required: how many patients; split by area only if their college asks for that). Colleges often change requirements without updating the file: **the student's updates always win.** No official file? Ask them to list their sections and numbers.

**B. Official forms: how should I treat them?**
- **Keep them exactly as they are:** the official pages untouched, with my cover and section pages around them (PDF, built with `merge_pdf.py`).
- **Same forms, just my colours:** official wording and layout, recoloured (`"formLook": "official"`).
- **Redesign them:** official wording, in the full new design.
- **Rebuild them:** official wording, rearranged into a cleaner layout (more writing space, clearer order).

**C. Design.** Offer two ways, plus a third if they sent inspiration:
- **Quick:** four questions. Every other detail follows the style.
  1. **Style** (`styles/`):
     - Clean Minimal: calm and simple, lots of white space, one accent colour
     - Swiss Grid: organised and modern, big numbers, left-aligned titles
     - Classic Academic: formal, serif font, fine double rules, like a certificate
     - Editorial: elegant like a magazine, large serif titles, a big number per section
     - Soft & Cute: friendly, rounded shapes, soft colours, small doodles
     - Japandi Calm: quiet and natural, earthy tones, soft curves
     - Bold Block: strong, thick borders, solid colour blocks
     - Field Journal: like a notebook, dotted paper, typewriter labels, a stamp
  2. **Colour type:** pastel (soft and light), muted (greyed, grown-up), strong (bright), deep (rich, formal), earthy (warm, natural), monochrome (shades of one colour), neutral + one pop (grey with one bright accent), or black & white (prints on any printer).
  3. **Main colour:** a name (blue, teal, pink, burgundy...), hex codes, or **"match a picture"**: they send any photo, gradient or screenshot and the colours are pulled from it.
  4. **Cover:** text only, or their own photo (full page or framed) and/or logos (university, hospital).
- **Customise everything:** the quick questions, then any of these:
  - Header shape (12 presets, curvy ones included, see `styles/_headers.json`), or none
  - Section pages: number style (01, 1, I or none), an icon, their own photo per section, edge tabs for printed books, "needed: 4 ☐☐☐☐" checklist
  - Contents page: none, simple list, with page numbers, or a progress list with tick boxes
  - Page numbers: none, bottom centre, bottom right, bottom left, top right or outer edge; "3", "Page 3", "3 / 40" or "– 3 –"; shown on section pages or not
  - Font (`scripts/fonts.json`, cross-platform only), and a different heading font if they like
  - Will they fill it **by hand** (taller writing lines) or **on a computer** (compact)?
  - Mix styles, e.g. Editorial covers with Soft & Cute forms
- **From inspiration:** "Want me to design it in the spirit of what you sent?" Make a style file from it (Step 3). Ask for more inspiration if one picture isn't enough to go on. Capture the feel without copying anyone's artwork, logo or exact layout.

**D. Finished cases** (only if they shared some): keep each case exactly as written, or move it into the design? Redesigning moves their text only. Never add content.

**E. Basics.** Name, university ID, group, university, academic year, block name, block start date and number of weeks, **portrait or landscape** (always A4), and output: Word, PDF or both.

**F. Print or digital?** "Will you print this logbook, or keep it digital?"
- **Digital:** skip the rest of this step.
- **Print:** then ask: ring binder or spiral (adds inner margin), double-sided (sections start on a right-hand page; page numbers can go on the outer edge), and ink saver (no big coloured areas).

**G. Extras** (all optional): how-to page, contacts page, rotation timetable, learning objectives, reflection pages, notes pages, signature tracker, back cover, and the phone requirements card (wallpaper image, text, or both).

## Step 3: Build

Copy the skill folder to the working directory. Scripts use Node `docx`, Python Pillow and pypdf (`pip install pypdf` if missing), and LibreOffice for PDF.

1. Write `config.json` next to any photos and logos (see `scripts/config.example.json`):
   - **Basics:** `studentName`, `studentId`, `group`, `university` ("University · College of Medicine"), `year`, `coverKicker` (block name), `coverTitle`
   - **Design:** `style` (a style name, a path to a style file, or a mix like `{"base": "swiss-grid", "cover": "editorial", "header": "wave"}`), `colours` (`{"type": "pastel", "main": "pink"}`, `{"custom": ["#hex", ...]}` or `{"picture": "photo.jpg"}`), `orientation`, `font`, `headingFont`, `fill` (`hand` or `computer`), `header`, `cover` (`photo`, `photoMode` `full` or `framed`, `logos`, `icon`), `dividers` (`number`, `icon`, `tabs`), `contents`, `pageNumbers` (`position`, `format`, `dividers`), `print` (`printed`, `binding`, `doubleSided`, `inkSaver`), `backCover`, `formLook`, `output`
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
8. **Look at every page** (render the PDF to images) before delivering. Check: no text over pictures, no spill-over pages (trim writing lines or split the form), names that fit, tables inside the margins, attendance on one landscape page, readable colours.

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
- Icons are simple line drawings from `art.py` (stethoscope, heart, brain, ecg, pill, cross). Never copied clip art.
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
