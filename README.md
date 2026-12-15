# Medical Student Logbook Builder

A Claude skill that builds your clinical rotation logbook before your block starts, matched to your university's requirements and in a clean, human-looking design you choose.

![Sample pages](docs/screenshots/00-overview.png)

## What it does
- **Builds your logbook** from your university's official logbook (or from a list of requirements): cover, divider pages, patient assessment, case discussion, clerking, Mini-CEX, DOPS, attendance sheet, Log of Patients.
- **Your design:** reuse your own past design, or pick a colour theme, font, alignment and cover photo.
- **Official forms your way:** keep them untouched, just recolour them, or fully redesign them.
- **Collects your finished cases** and puts them in the right place.
- **Types up handwriting** from photos.
- **Proofreads (optional)** and flags patient-privacy problems.
- **Final check:** tells you what's missing before you submit.
- **Extras:** a signature tracker and a requirements card for your phone (image or text).

## What it does *not* do
It won't write your cases or log patients for you. Those have to be your own work.

## Sample pages
| Cover | Divider | Example form | Phone card |
|---|---|---|---|
| ![](docs/screenshots/01-cover-blue.png) | ![](docs/screenshots/02-divider-blue.png) | ![](docs/screenshots/03-case-form.png) | ![](docs/screenshots/11-phone-card-blue.png) |
| ![](docs/screenshots/08-cover-purple.png) | ![](docs/screenshots/09-divider-purple.png) | ![](docs/screenshots/10-form-purple.png) | ![](docs/screenshots/12-phone-card-purple.png) |

*All sample data and example forms are made up. No university's forms are included.*

## Install
1. Download this folder (or the `.skill` file from Releases).
2. In Claude, add it as a skill (Settings → Capabilities / Skills → upload). The exact menu depends on your Claude app and plan.
3. Start a chat: *"Build my logbook"*, then attach your official logbook if you have one.

## Your university's forms
This skill doesn't include any university's forms. It rebuilds the forms from **your own** official logbook each time, for your personal use.

## Output
Word (`.docx`, editable) and/or PDF. Fonts are limited to ones that look the same in Word (Windows/Mac) and Google Docs.

## Folder
```
SKILL.md                 instructions Claude follows
scripts/                 builders (Node docx + Python)
  build.js               cover, dividers, forms
  forms.js               generic form builder (no university forms included)
  lop.js                 Log of Patients
  requirements_card.py   phone wallpaper card
  merge_pdf.py           keep official PDF pages untouched
  themes.json, fonts.json
assets/                  header strip + cover (regenerated per theme)
docs/screenshots/        sample pages (fake data)
```

## Author
Made by **Aseel Abu-Alnasr** ([@Aequorea2003](https://github.com/Aequorea2003)), a medical student who'd rather spend her time learning medicine than formatting logbooks.

## Licence
MIT. See `LICENSE`.
