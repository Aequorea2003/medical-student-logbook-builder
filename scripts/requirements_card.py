"""Phone-wallpaper requirements card (1080 x 2340 px) in the logbook's style. Run prepare.py first.
Usage: python3 requirements_card.py /abs/config.json out.png
config.json -> "card": {"title": "Internal Medicine", "items": [["DOPS", "4"], ["Mini-CEX", "1"]], "note": "60% signed by college staff"}
Also prints the same list as plain text, for students who prefer phone notes."""
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
cfg_path = os.path.abspath(sys.argv[1]); out = sys.argv[2]
cfg = json.load(open(cfg_path)); T = json.load(open(os.path.join(os.path.dirname(cfg_path), 'build', 'theme.json')))
K = T['colors']; F = T['style'].get('form', {}); card = cfg.get('card', {}); items = card.get('items', [])
h = lambda c: '#' + c
def font(sz, bold=False):
    for f in (['LiberationSans-Bold.ttf', 'DejaVuSans-Bold.ttf'] if bold else ['LiberationSans-Regular.ttf', 'DejaVuSans.ttf']):
        for root in ['/usr/share/fonts/truetype/liberation', '/usr/share/fonts/truetype/liberation2', '/usr/share/fonts/truetype/dejavu']:
            p = os.path.join(root, f)
            if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
W, H = 1080, 2340
bg = T['style']['cover'].get('bg') or ('#' + T['paper'])
bg = h(K.get(bg, bg.lstrip('#'))) if not str(bg).startswith('#') else bg
im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im)
if T['assets'].get('header'):   # the style's own header shape across the top
    hd = Image.open(T['assets']['header']).convert('RGBA'); hd = hd.resize((W, round(hd.height * W / hd.width))); im.paste(hd, (0, 0), hd)
radius = {'pill': 44, 'thick': 0, 'boxed': 0}.get(F.get('heading'), 0 if F.get('sig') == 'thick' else 22)
bold_look = F.get('sig') == 'thick'
y = 560   # leave room for the phone clock
d.text((W // 2, y), card.get('title', cfg.get('coverKicker', 'Logbook')), font=font(58, True), fill=h(K['head']), anchor='mm'); y += 74
d.text((W // 2, y), 'Logbook requirements', font=font(34), fill=h(K['subtext']), anchor='mm'); y += 100
for name, n in items:
    box = [110, y - 46, W - 110, y + 46]
    if bold_look: d.rectangle([box[0] + 10, box[1] + 10, box[2] + 10, box[3] + 10], fill=h(K['main']))
    d.rounded_rectangle(box, radius=radius, fill='#FFFFFF' if bold_look else h(K['soft']), outline='#111111' if bold_look else None, width=5 if bold_look else 0)
    d.text((150, y), name, font=font(36), fill=h(K['head']), anchor='lm'); d.text((W - 150, y), str(n), font=font(42, True), fill=h(K['head']), anchor='rm'); y += 118
if card.get('note'): d.text((W // 2, y + 30), card['note'], font=font(30), fill=h(K['subtext']), anchor='mm')
im.save(out); print('card:', out)
print('\n'.join([card.get('title', 'Logbook requirements')] + [f'- {a}: {b}' for a, b in items] + ([card['note']] if card.get('note') else [])))
