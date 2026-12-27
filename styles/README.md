# Style files

Each style is one JSON file. To add a style, copy the nearest one and change it. For a design made from a student's inspiration, write the file in their working folder and set `"style": "./my-style.json"` in `config.json`.

All positions are in pixels of a 794 × 1123 page (A4 at 96 dpi). Landscape pages scale them automatically.

## Top level

| Key | What it does |
|---|---|
| `name`, `description` | Shown to the student. One short sentence for the description. |
| `defaults` | Colour type and main colour used when the student doesn't choose: `{"type": "pastel", "main": "pink"}` |
| `fonts` | `heading`, `body`, optional `label` (from `scripts/fonts.json`) |
| `paper` | Page colour for every page: `"white"` or a hex like `"FAF7F1"` |
| `paperDots` | Dotted paper: `{"gap": 22, "color": "mix:grey:0.62:paper"}` |
| `header` | A preset from `_headers.json` (`none`, `line`, `corner`, `side`, `double`, `wave`, `arc`, `blob`, `curve`, `dotted`, `bar`, `running`) |
| `softShapes` | `true` keeps decoration light even when the student's colours are dark |
| `cover`, `divider` | The two picture pages (below) |
| `form` | How forms look (below) |

## Cover and divider

```json
"cover": {
  "bg": "F4F1EA",                       // page colour (optional, else paper)
  "fullPhoto": true,                    // may a photo fill the page? (text turns white)
  "photoBox": [x, y, w, h, radius],     // where a framed photo goes
  "logoBox": [x, y, w, h],              // where logos go (a row, up to 3)
  "shapes": [ ... ],                    // drawn picture layer
  "text": [ ... ]                       // editable Word text on top
}
```
Dividers also take `number` (`digits` 01, `plain` 1, `roman` I, `none`), `decorBox` (where an icon or section photo goes), `decorColor` and `tab` (edge tab).

### Shapes

| Shape | Example |
|---|---|
| rectangle | `{"rect": [x, y, w, h], "fill": "main", "outline": "black", "width": 4, "radius": 10}` |
| ellipse | `{"ellipse": [x, y, w, h], "fill": "soft"}` |
| blob | `{"blob": [cx, cy, rx, ry], "seed": 3, "fill": "set0"}` (soft organic shape; change `seed` for a new outline) |
| line | `{"line": [[x1, y1], [x2, y2]], "color": "mid", "width": 2, "dash": [1, 5]}` |
| curve | `{"curve": [[x0, y0], [c1], [c2], [x1, y1], ...], "color": "line", "width": 2}` (cubic, chain in threes; add `"fill"` and `"close": true` for a filled wave) |
| polygon | `{"poly": [[x, y], ...], "fill": "white", "outline": "ink", "width": 1.5}` |
| dots | `{"dots": 22, "color": "grey"}` |
| icon | `{"icon": "stethoscope", "box": [x, y, size], "color": "mid"}` (`stethoscope`, `heart`, `brain`, `ecg`, `pill`, `cross`, or `"{icon}"` for the student's choice) |
| drawn text | `{"draw_text": "YEAR", "at": [x, y], "size": 24, "mono": true, "bold": true, "rot": -12}` (only for decoration such as stamps) |
| hearts | `{"hearts": [cx, y, size, gap]}` (one outline heart per required form) |

Any shape can take `"if"`: `photo`, `nophoto`, `need`, `subtitle`, `group`, `year`, `logos`.

### Text

```json
{ "t": "{name} · {id} · Group {group}", "x": 70, "y": 1010, "w": 460, "size": 16, "color": "ink",
  "font": "heading|body|label", "bold": true, "italic": true, "caps": true, "lower": true,
  "ls": 2, "align": "left|center|right", "stack": true, "line": 0.95, "if": "group" }
```
- Fields: `{kicker}` block name, `{title}`, `{name}`, `{id}`, `{group}`, `{uni}`, `{uni1}`, `{uni2}`, `{year}`, `{yearShort}`, `{abbr}`, `{dates}`; on dividers also `{num}`, `{section}`, `{subtitle}`, `{need}`, `{boxes}` (tick boxes).
- A part between ` · ` disappears when its field is empty, so "Group" never shows alone.
- `ls` is letter spacing in px. `stack` splits the text onto two lines.

## Colours

Use roles, never fixed colours, so every palette works: `ink`, `main`, `mid`, `accent`, `soft`, `wash`, `head` (readable heading colour), `subtext`, `line`, `set0`–`set4`, `paper`, `white`, `black`, `grey`, `grey2`, `lightgrey`, `faint`. Mix with `"mix:main:0.5"` (50% towards white) or `"mix:grey:0.6:paper"`. A fixed hex is fine for neutral details such as grid lines.

## Form look

| Key | Options |
|---|---|
| `titleAlign` | `center`, `left` |
| `titleSize`, `titleBold`, `titleCaps` | title size in px, bold, capitals |
| `subColor`, `subItalic`, `subFont` | the line under the title |
| `heading` | `plain`, `rule` (thick line above, capitals), `centerCaps`, `pill` (soft highlight), `bar` (black label), `label` (typewriter capitals) |
| `headingSize`, `headingBold`, `subheadItalic` | |
| `info` | info table: `tint`, `lines`, `dark`, `boxed` |
| `lines` | writing lines: `single`, `dotted`, `dashed`, `thick` (+ `lineColor`) |
| `check` | tick boxes: `square`, `circle` |
| `sig` | signature box: `box`, `double`, `top`, `thick` |
| `pageNumber`, `pageFormat`, `pageItalic`, `pageFont` | default page numbers |

## Making a style from inspiration

1. Name the mood in a few words (e.g. "airy, botanical, soft green").
2. Match the colours: use `{"picture": "inspiration.jpg"}` or the hex codes you can read.
3. Pick the closest existing style and change only what the inspiration shows: fonts, alignment, header preset, shapes, form look.
4. Keep it original: borrow the feel, never someone's artwork, logo or exact layout.
5. Build, look at every page, and simplify anything that looks templated.
