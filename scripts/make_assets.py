"""Regenerate the header strip and cover background from the theme in config.json.
Usage: python3 make_assets.py /abs/path/config.json     (theme preset name or {"strip": [4 hex colours]})
   or: python3 make_assets.py "#hex1" "#hex2" "#hex3" "#hex4" [cover_bg]
Writes ../assets/strip.png and ../assets/cover.png."""
import sys, os, json
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__))
presets = json.load(open(os.path.join(here, 'themes.json')))
args = sys.argv[1:]
if args and args[0].endswith('.json'):
    th = json.load(open(args[0])).get('theme', 'blue')
    if isinstance(th, str): th = presets.get(th.lower(), presets['blue'])
    else: th = {**presets.get(th.get('preset', ''), {}), **th}
    C = th.get('strip', presets['blue']['strip']); bg = th.get('cover', C[0])
elif len(args) >= 4:
    C = args[:4]; bg = args[4] if len(args) > 4 else C[0]
else:
    C = presets['blue']['strip']; bg = C[0]
out = os.path.join(here, '..', 'assets')
W, H = 2400, 120; im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
for i, c in enumerate(C): d.rectangle([i * W // 4, 0, (i + 1) * W // 4, H], fill=c)
im.save(os.path.join(out, 'strip.png'))
W, H = 1240, 1754
photo = None
if args and args[0].endswith('.json'):
    cfg = json.load(open(args[0])); p = cfg.get('coverPhoto')
    if p: photo = os.path.join(os.path.dirname(os.path.abspath(args[0])), p)
if photo:
    # full-bleed photo, cropped to A4, with a dark theme-coloured veil so white text stays readable
    ph = Image.open(photo).convert('RGB'); r = max(W / ph.width, H / ph.height)
    ph = ph.resize((int(ph.width * r) + 1, int(ph.height * r) + 1)); l = (ph.width - W) // 2; t = (ph.height - H) // 2
    ph = ph.crop((l, t, l + W, t + H)); veil = Image.new('RGB', (W, H), bg)
    im = Image.blend(ph, veil, 0.55)
else:
    im = Image.new('RGB', (W, H), bg)
d = ImageDraw.Draw(im)
for i, c in enumerate(C): d.rectangle([i * W // 4, 0, (i + 1) * W // 4, 70], fill=c)
d.rectangle([0, H - 24, W, H], fill=C[1])
im.save(os.path.join(out, 'cover.png')); print('assets written:', C)
