"""Phone-wallpaper requirements card (1080 x 2340 px) in the logbook theme.
Usage: python3 requirements_card.py /abs/config.json out.png
Reads config.json -> "card": {"title": "Internal Medicine · Block 5", "items": [["DOPS", "4"], ["Mini-CEX", "1"], ...], "note": "60% signed by college staff"}
Also prints the same list as plain text (for students who prefer phone notes)."""
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]
presets = json.load(open(os.path.join(here, 'themes.json')))
th = cfg.get('theme', 'blue'); th = presets.get(th, presets['blue']) if isinstance(th, str) else {**presets.get(th.get('preset', ''), {}), **th}
strip = th.get('strip', presets['blue']['strip']); bg = th.get('cover', strip[0])
card = cfg.get('card', {}); items = card.get('items', [])
def font(sz, bold=False):
    for f in (['DejaVuSans-Bold.ttf', 'LiberationSans-Bold.ttf'] if bold else ['DejaVuSans.ttf', 'LiberationSans-Regular.ttf']):
        for root in ['/usr/share/fonts/truetype/dejavu', '/usr/share/fonts/truetype/liberation', '/usr/share/fonts/truetype/liberation2']:
            p = os.path.join(root, f)
            if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
W, H = 1080, 2340; im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im)
for i, c in enumerate(strip): d.rectangle([i * W // 4, 0, (i + 1) * W // 4, 40], fill=c)
y = 520  # leave room for the phone clock
d.text((W // 2, y), card.get('title', cfg.get('coverKicker', 'Logbook')), font=font(54, True), fill='white', anchor='mm'); y += 70
d.text((W // 2, y), 'Logbook requirements', font=font(34), fill='#' + th.get('coverText', 'CCCCCC'), anchor='mm'); y += 90
for name, n in items:
    d.rounded_rectangle([110, y - 44, W - 110, y + 44], radius=22, fill='#' + th.get('heading', '0D568C'))
    d.text((150, y), name, font=font(36), fill='white', anchor='lm'); d.text((W - 150, y), str(n), font=font(40, True), fill='white', anchor='rm'); y += 112
if card.get('note'): d.text((W // 2, y + 30), card['note'], font=font(30), fill='#' + th.get('coverSub', 'DDDDDD'), anchor='mm')
im.save(out); print('card:', out)
print('\n'.join([card.get('title', 'Logbook requirements')] + [f'- {a}: {b}' for a, b in items] + ([card['note']] if card.get('note') else [])))
