"""Colour palettes for the logbook.

A palette is built from one of three sources (config.json -> "colours"):
  {"type": "pastel", "main": "pink"}         colour type + main colour (name or hex)
  {"custom": ["#123456", "#...", ...]}        the student's own hex codes (darkest first is best, any order works)
  {"picture": "my_photo.jpg"}                 matched from any picture (photo, gradient, screenshot)

Every palette has the same roles, so every style can use any palette:
  ink    darkest colour, used for headings and dark backgrounds
  main   the main colour
  mid    a lighter partner, used for subheadings and lines
  accent a second colour for small highlights
  soft   light tint (table fills)        wash  very light tint (alternate rows)
  paper  page colour (white unless the style uses paper)
  set    five colours that sit well together (decorations, Log of Patients areas)
"""
import colorsys, json, os, sys

TYPES = {
    'pastel':   'Soft and light, gentle',
    'muted':    'Greyed and grown-up',
    'vivid':    'Bright, used in small doses',
    'deep':     'Rich and formal',
    'earthy':   'Warm and natural',
    'mono':     'Shades of one colour',
    'neutral':  'Grey and white, one bright accent',
    'inksaver': 'Black and white, prints well on any printer',
}
ALIASES = {'strong': 'vivid', 'jewel': 'deep', 'dusty': 'muted', 'monochrome': 'mono', 'neutral+pop': 'neutral',
           'bw': 'inksaver', 'black and white': 'inksaver', 'ink saver': 'inksaver', 'earth': 'earthy'}
HUES = {'red': 4, 'coral': 12, 'orange': 26, 'amber': 40, 'yellow': 48, 'olive': 70, 'lime': 85, 'green': 140,
        'emerald': 152, 'mint': 160, 'teal': 175, 'turquoise': 182, 'cyan': 190, 'sky': 200, 'blue': 214,
        'navy': 222, 'cobalt': 232, 'indigo': 245, 'purple': 270, 'lavender': 262, 'violet': 280, 'plum': 300,
        'magenta': 315, 'pink': 340, 'rose': 350, 'burgundy': 352, 'maroon': 356, 'brown': 24, 'terracotta': 18, 'clay': 18, 'sage': 95, 'sand': 36, 'grey': 210, 'gray': 210}

def hx(rgb): return '%02X%02X%02X' % tuple(max(0, min(255, round(v))) for v in rgb)
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def hsl(h, s, l):
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360, l / 100, s / 100); return hx((r * 255, g * 255, b * 255))
def to_hsl(h):
    r, g, b = [v / 255 for v in rgb(h)]; H, L, S = colorsys.rgb_to_hls(r, g, b); return H * 360, S * 100, L * 100
def lum(h):
    def c(v): v /= 255; return v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4
    r, g, b = rgb(h); return .2126 * c(r) + .7152 * c(g) + .0722 * c(b)
def contrast(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True); return (la + .05) / (lb + .05)
def darken_to(h, bg='FFFFFF', ratio=4.5):
    """Darken a colour until text in it is readable on bg."""
    H, S, L = to_hsl(h)
    while contrast(hsl(H, S, L), bg) < ratio and L > 5: L -= 2
    return hsl(H, S, L)
def mix(h, t, other='FFFFFF'):
    a, b = rgb(h), rgb(other); return hx([a[i] + (b[i] - a[i]) * t for i in range(3)])

def hue_of(main):
    if main is None: return 214
    if isinstance(main, (int, float)): return main
    m = str(main).strip().lower()
    if m in HUES: return HUES[m]
    if m.startswith('#') or len(m) == 6: return to_hsl(m)[0]
    return 214

def from_type(kind, main):
    kind = ALIASES.get(str(kind).lower(), str(kind).lower())
    if kind not in TYPES: kind = 'muted'
    H = hue_of(main)
    exact = str(main).startswith('#') if main else False
    if kind == 'pastel':
        s = [hsl(H + d, 62, 86) for d in (0, 45, 150, 205, 262)]
        p = dict(ink=hsl(H, 32, 28) if 170 < H < 300 else hsl(H + 270, 25, 33), main=hsl(H, 62, 80), mid=hsl(H, 55, 66), accent=s[1])
    elif kind == 'muted':
        s = [hsl(H + d, 22, 60) for d in (0, 40, 120, 180, 280)]
        p = dict(ink=hsl(H, 18, 26), main=hsl(H, 24, 52), mid=hsl(H, 22, 66), accent=hsl(H + 150, 28, 66))
    elif kind == 'vivid':
        s = [hsl(H + d, 85, 52) for d in (0, 30, 165, 210, 270)]
        warm = H < 75 or H > 300
        p = dict(ink='111111', main=hsl(H, 85, 52), mid=hsl(H, 75, 42), accent=hsl(225, 80, 45) if warm else hsl(46, 100, 62))
    elif kind == 'deep':
        s = [hsl(H + d, 55, 27) for d in (0, 140, 200, 260, 320)]
        p = dict(ink=hsl(H, 55, 22), main=hsl(H, 58, 30), mid=hsl(H, 40, 45), accent='B08D57')
    elif kind == 'earthy':
        s = ['64734E', 'BC7455', 'CCA056', 'D9CFBE', '287C82']
        main_c = min(s, key=lambda c: min(abs(to_hsl(c)[0] - H), 360 - abs(to_hsl(c)[0] - H)))
        p = dict(ink='3B3A36', main=main_c, mid=mix(main_c, .35), accent=s[1] if main_c != s[1] else s[0])
    elif kind == 'mono':
        s = [hsl(H, 55, l) for l in (16, 28, 42, 68, 88)]
        p = dict(ink=s[0], main=s[1], mid=s[2], accent=s[3])
    elif kind == 'neutral':
        s = ['2B2B2B', '7A7A7A', 'D9D9D9', 'F4F4F4', hsl(H, 78, 38)]
        p = dict(ink='2B2B2B', main=hsl(H, 78, 38), mid='7A7A7A', accent=hsl(H, 78, 38))
    else:  # inksaver
        s = ['111111', '555555', '999999', 'D0D0D0', 'EEEEEE']
        p = dict(ink='111111', main='333333', mid='777777', accent='555555')
    if exact and kind not in ('earthy', 'neutral', 'inksaver'):
        p['main'] = str(main).lstrip('#').upper()
    p['set'] = s; p['type'] = kind
    return finish(p)

def finish(p):
    p.setdefault('paper', 'FFFFFF')
    p['soft'] = p.get('soft') or mix(p['main'], .78)
    p['wash'] = p.get('wash') or mix(p['main'], .9)
    if lum(p['main']) > .6:  # very light main colour: build tints from mid instead
        p['soft'] = mix(p['mid'], .7); p['wash'] = mix(p['mid'], .85)
    p['head'] = darken_to(p['ink'])          # heading text colour, always readable on white
    p['subtext'] = darken_to(p['mid'], ratio=3.2)
    p['line'] = mix(p['mid'], .55)
    return p

def from_custom(colours):
    cs = [c.lstrip('#').upper() for c in colours if c]
    cs = sorted(cs, key=lum)
    while len(cs) < 5: cs.append(mix(cs[-1], .5))
    p = dict(ink=cs[0], main=cs[1], mid=cs[2], accent=cs[3], set=cs[:5], type='custom')
    return finish(p)

def from_picture(path, n=6):
    """Pull the main colours from any picture, darkest first."""
    from PIL import Image
    im = Image.open(path).convert('RGB'); im.thumbnail((200, 200))
    q = im.quantize(colors=n, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()[:n * 3]; counts = sorted(q.getcolors(), reverse=True)
    cols = []
    for _, i in counts:
        c = hx(pal[i * 3:i * 3 + 3])
        if all(sum(abs(a - b) for a, b in zip(rgb(c), rgb(o))) > 40 for o in cols): cols.append(c)
    return from_custom(cols[:5])

def resolve(cfg, base_dir='.', default=None):
    c = cfg.get('colours') or {}
    if isinstance(c, str): c = {'type': c}
    if c.get('picture'): p = from_picture(os.path.join(base_dir, c['picture']))
    elif c.get('custom'): p = from_custom(c['custom'])
    else:
        d = default or {}
        p = from_type(c.get('type') or d.get('type', 'muted'), c.get('main') or d.get('main', 'blue'))
    if cfg.get('print', {}).get('inkSaver'): p['paper'] = 'FFFFFF'
    return p

if __name__ == '__main__':  # python3 palette.py picture.jpg   or   python3 palette.py pastel pink
    a = sys.argv[1:]
    p = from_picture(a[0]) if len(a) == 1 else from_type(a[0], a[1])
    print(json.dumps({k: v for k, v in p.items()}, indent=1))
