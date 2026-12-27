# Medical Student Logbook Builder

A Claude skill that builds your clinical rotation logbook before your block starts: matched to your university's requirements and forms, in a design you choose, as Word and/or PDF.

**[⬇ Download the latest version](../../releases/latest)** · then add it to Claude as a skill (see [Install](#install))

![The 8 styles](docs/screenshots/00-styles-overview.png)

## What it does
- **Builds your logbook** from your university's official logbook (or a list of requirements). It finds every requirement (Mini-CEX, DOPS, case discussion, history, Log of Patients...), asks how many of each you need, and builds the cover, section pages, contents and forms.
- **Designs it your way:** 8 styles, 8 colour types and any main colour, colours matched from a picture, 12 header shapes, your own photos and logos. Or send a design you like or an old logbook, and it makes something in that spirit.
- **Official forms your way:** keep them untouched, just recolour them, redesign them, or rebuild them with a cleaner layout.
- **Collects your finished cases** and puts them in the right place.
- **Types up handwriting** from photos.
- **After you write:** grammar and language check, patient-privacy flags, an overall review with advice, and a final check of what's still missing before you submit.
- **Extras:** contents with progress tick boxes, how-to page, contacts, timetable, learning objectives, reflection and notes pages, attendance sheet, signature tracker, and a requirements card for your phone.
- **Print or digital:** digital logbooks get typing boxes that grow as you type and tick boxes you can click, instead of writing lines. For printing it adds writing lines, binding margins, sections on right-hand pages, and an ink-saver mode.
- **Pictures for your rotation:** a small drawing that fits your block (a heart for Cardiology, a brain for Neurology...) on the cover and section pages, if you want one.
- **Never skips a question:** it asks about your rotation, requirements, forms, design and extras one round at a time, then shows a checklist of your answers before it builds.

## What it does *not* do
It won't write your cases or log patients for you. Those have to be your own work.

## The styles
Each style has its own cover, section pages, header and form look. Every style works with every colour.

<details open><summary><b>Clean Minimal</b>: calm and simple</summary>

![Clean Minimal](docs/screenshots/01-clean-minimal.png)
</details>
<details><summary><b>Swiss Grid</b>: organised and modern</summary>

![Swiss Grid](docs/screenshots/02-swiss-grid.png)
</details>
<details><summary><b>Classic Academic</b>: formal and traditional</summary>

![Classic Academic](docs/screenshots/03-classic-academic.png)
</details>
<details><summary><b>Editorial</b>: elegant, like a magazine</summary>

![Editorial](docs/screenshots/04-editorial.png)
</details>
<details><summary><b>Soft & Cute</b>: friendly and light</summary>

![Soft & Cute](docs/screenshots/05-soft-cute.png)
</details>
<details><summary><b>Japandi Calm</b>: quiet and natural</summary>

![Japandi Calm](docs/screenshots/06-japandi-calm.png)
</details>
<details><summary><b>Bold Block</b>: strong and confident</summary>

![Bold Block](docs/screenshots/07-bold-block.png)
</details>
<details><summary><b>Field Journal</b>: personal, like a notebook</summary>

![Field Journal](docs/screenshots/08-field-journal.png)
</details>

## Colours
Pick a colour type, then any colour by name or hex code. Or send a picture and the colours are matched from it.

![Colour types](docs/screenshots/09-colour-types.png)

## Headers, covers and section pages
![Header shapes](docs/screenshots/10-headers.png)
![Cover options](docs/screenshots/11-cover-options.png)
![Section pages](docs/screenshots/12-section-pages.png)

## Extra pages
![Extra pages](docs/screenshots/13-extra-pages.png)
![Phone card](docs/screenshots/14-phone-card.png)

*All sample data and example forms are made up. No university's forms are included.*

## Install
1. Download the `.skill` file from [Releases](../../releases/latest) (or this whole folder).
2. In Claude, add it as a skill (Settings → Capabilities / Skills → upload). The exact menu depends on your Claude app and plan.
3. Start a chat: *"Build my logbook"*, then attach your official logbook and any design inspiration.

## How it works
1. **Share** your official logbook, inspiration and finished cases (all optional).
2. **Confirm** in one go: requirements and how many of each form, how to treat the official forms, the design (quick: style, colour type, colour, cover), basics, print or digital, extras.
3. **Get** your logbook as Word and/or PDF, plus the phone card if you want it.
4. **Come back** when you've filled it in for the language check, privacy flags, overall review and final completeness check.

## Your university's forms
This skill doesn't include any university's forms. It rebuilds the forms from **your own** official logbook each time, for your personal use.

## Output
Word (`.docx`, editable) and/or PDF, always A4 (portrait or landscape). Fonts are limited to ones that look the same in Word (Windows/Mac) and Google Docs.

## Folder
```
SKILL.md                 instructions Claude follows
styles/                  one file per style + header shapes (README explains the format)
scripts/
  prepare.py             colours, pictures and style for each build
  palette.py             colour types, hex codes, colours from a picture
  art.py                 draws shapes, headers and icons
  build.js               cover, contents, section pages, forms, page numbers
  forms.js               generic form builder and extra pages (no university forms)
  lib.js                 shared building blocks
  lop.js                 Log of Patients as a separate file (optional)
  requirements_card.py   phone wallpaper card
  merge_pdf.py           keep official PDF pages untouched
  toc_pages.py           page numbers for the contents page
  make_pdf.sh            runs everything
docs/screenshots/        sample pages (fake data)
```

## Feedback
Found a bug or have an idea? Open an [issue](../../issues).

## Author
Made by **Aseel Abu-Alnasr** ([@Aequorea2003](https://github.com/Aequorea2003)), a medical student who'd rather spend her time learning medicine than formatting logbooks.

## Licence
MIT. See `LICENSE`.
