---
name: medical-student-logbook-builder
description: Builds a medical student's clinical rotation logbook (cover, dividers, patient assessment, case discussion, clerking, Mini-CEX, DOPS, attendance, Log of Patients, signature tracker) in a clean, human-looking design as Word and/or PDF. Can also put finished cases together, type up handwritten pages, proofread, and check the logbook is complete. Use when a student asks for a logbook, logbook forms, or help with a rotation logbook.
---

# Medical Student Logbook Builder

Builds a rotation logbook that fits one student exactly: their requirements, their colours, their style. Works for any medical school. English only.

## Step 0 — Welcome (always first)

Open with a short, friendly message. Keep this content, in your own words:

> Hi! I build your rotation logbook so it's ready before you start, though using me mid-block or at the end is fine too. Here's what I can do:
> - **Build your logbook** from your university's requirements, in a design you choose.
> - **Collect your finished cases:** drop in cases you've already written and I'll place them in the right section.
> - **Type up handwriting:** send photos of handwritten pages and I'll turn them into typed text.
> - **Proofread (optional):** I fix grammar and spelling without changing your content, and flag patient-privacy problems.
> - **Final check:** I compare your filled logbook with the requirements and tell you what's missing.
> - **Extras:** a signature tracker, and a requirements card for your phone.
>
> **One thing I don't do:** I won't write your cases or log patients for you. Those have to be your own work.
>
> To start, share any of these (all optional):
> 1. **Your university's official logbook** (the forms and requirements)
> 2. **A logbook you designed before**, if you want me to reuse your style
> 3. **Finished cases or photos** you want included

If they share nothing, go to Step 2 and ask about requirements directly.

## Step 1 — Read everything (no questions yet)

- **Official logbook:** find the requirement table and every form. Note each section, form, number required and who signs it, and list DOPS and Mini-CEX forms by name. Anything unclear gets a ❓, never a guess.
- **Their old design:** note fonts, colours, header or strip style, alignment, divider style and table style, then reuse them.
- **Finished cases:** note which section each belongs to, and whether it's typed or handwritten.

## Step 2 — One confirmation message

Send everything as one message (use the question tool if available). Defaults apply to anything they skip.

**A. Requirements checklist.** A checkbox table of every section found. They tick what they need, fix the numbers, and add verbal updates (colleges often change requirements without updating the file, and **their updates always win**). Nothing is fixed: Log of Patients, attendance and so on are just rows. If there's no official file, ask them to list their sections and numbers.

**B. Official forms: how should I treat them?**
- **Keep them exactly as they are:** use the official pages untouched, with only my cover and dividers added around them (built with `merge_pdf.py`, PDF output).
- **Same forms, just my colours:** official wording and layout, recoloured to the theme.
- **Fully redesign them:** official wording, the full new design.

**C. Design.**
- If they shared their own design → "Use the same design?" (default yes).
- Otherwise offer:
  - **Theme:** blue, purple, orange, green, mix, or their own 4 colours (darkest first)
  - **Font:** from `scripts/fonts.json`, offered by friendly name. Only fonts that look the same in Word (Windows and Mac) and Google Docs:
    - Clean (Arial)
    - Classic (Georgia)
    - Formal (Times New Roman)
    - Friendly (Trebuchet MS)
    - Wide & clear (Verdana)
  - **Style concept:** clean & minimal, soft & warm, or bold & modern
  - **Title alignment:** centered or left
  - **Photos:** a cover photo? Photos on divider pages? (Their own photos only.)

**D. Finished cases** (only if they shared some): "Keep each case exactly as you wrote it, or redesign it to match the rest of the logbook?" Redesigning means moving their text into the design. Never add content.

**E. Basics.** Name, university ID, group, block name, block start date and number of weeks, and output: Word, PDF or both.

**F. Requirements card.** "Want it as a phone wallpaper image, as text for your notes, or both?"

## Step 3 — Build

Copy the skill folder to the working directory. Scripts use Node `docx`, Python Pillow and PyMuPDF.

1. Write `config.json` (see `scripts/config.example.json`):
   - **Basics:** `studentName`, `studentId`, `group`, `university`, `coverKicker` (block name), `coverTitle`
   - **Design:** `theme` (preset or `{"strip": [4 hex]}`), `font`, `align` (`center` or `left`), `output` (`word`, `pdf` or `both`), `coverPhoto` (path, optional)
   - **`sections`:** in the confirmed order. Each section gets a numbered divider unless `"divider": false`, and can add `"photo"`. Item types:
     - `blank`
     - `form` (+ `spec`): **any form, rebuilt from the student's own official logbook**. The spec lists title, info fields and blocks (headings, writing lines, checklists, numbered steps, rating tables, tables, boxes, action plan). See `buildForm` in `scripts/forms.js` and the examples in `config.example.json`.
     - `attendance` (+ `start`, `weeks`, `duties` columns)
     - `tracker`
     - `custom` (+ `module`, `fn`): finished cases
   - **No university forms ship with this skill.** Every official form is rebuilt each time from the file the student provides, for their personal use. Never add a university's form wording to the skill files.
   - **Extras:** `tracker` items and `card` items
2. Run `scripts/make_pdf.sh /abs/config.json "<Name> - <Block> Logbook"`.
3. **Log of Patients** (only if required) is a separate file. Run `LOGBOOK_CONFIG=... LOP_ROWS=rows.json node scripts/lop.js`. It has 10 rows per page, one soft colour per area, and a legend. The rows stay empty for the student to fill.
4. **Keep official forms untouched (option B1):** build the cover and dividers, then `scripts/merge_pdf.py plan.json final.pdf` to put the official pages in order.
5. **Rebuilding official forms:** write one `form` spec per official form from the student's file. Keep the official wording and numbering (even if it skips a number). Specs stay in the student's working folder and are never saved into the skill.
6. **Requirements card:** run `scripts/requirements_card.py config.json card.png`. It also prints the text version.
7. **Look at every page** (render to images) before delivering. Check for spill-over pages, wrapped names, tables that fit, and the attendance sheet fitting on one landscape page.

## Step 4 — Proofread (optional, when they upload their filled logbook)

- Fix grammar, spelling and unclear sentences. Don't rewrite clinical content or add facts. List the changes, or return a tracked-changes copy.
- **Typing up handwriting:** transcribe exactly. Mark anything unreadable as [unclear] instead of guessing.
- **Privacy flags:** real patient names (suggest Pt F / Pt M), national ID numbers, phone numbers, and photos showing patient labels or faces. Recommend removing them.

## Step 5 — Final completeness check

- Compare the filled logbook with the confirmed requirements in a table, e.g. "DOPS 2/4 ❌, Clerking 1/1 ✅".
- Flag missing signatures, stamps or dates, empty required fields, and Log of Patients dates that don't appear in the attendance sheet.

## Design rules: make it look human, not AI-made

- **One font family** for the whole file, from the cross-platform list.
- **Calm hierarchy:** headings bigger and bold in the theme's dark colour, with **no background behind headings**. Subheadings in the lighter theme colour.
- Plenty of white space. Don't put every section in a box. No emoji, no icon decorations, no gradient text, no drop shadows.
- The colour strip is a **header on the first page of each form only**. No footers or page numbers unless asked.
- Divider pages hold only the strip, number, title and optional subtitle or photo.
- Info tables use soft alternating tint rows with white lines. Writing lines are plain grey.
- **No student name or ID inside forms.** Those go on the cover only. Forms keep Date and Hospital / Location.
- **Form endings:** keep what the student fills and the assessor's name, stamp and signature. Drop tutor-feedback boxes only if the student asks.
- Before delivering, ask yourself: *would a human designer have made this choice?* If something looks templated or flashy, simplify it.

## Integrity rules (always)

- Never write cases, histories or examination findings for the student, and never invent patients, MRNs, dates or signatures.
- Their finished cases can be moved into the design, typo-fixed and formatted. Their meaning stays theirs.
- If a request crosses these lines, say so kindly and offer what you *can* do: blank forms, layout, proofreading, the checklist.
- Never put national ID numbers in any file.
