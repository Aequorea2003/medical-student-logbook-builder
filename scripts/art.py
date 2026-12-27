"""Draws the picture layer of each style: cover and divider backgrounds, headers, page paper, icons.
All text the student might edit stays in Word; this file only draws shapes.
Positions are in reference pixels of a 794 x 1123 page (A4 at 96 dpi) and scale to the real size."""
import math, os, random
from PIL import Image, ImageDraw, ImageFont, ImageOps

REF_W, REF_H = 794, 1123
DPI_SCALE = 1240 / 794        # art is saved at 150 dpi
SS = 2                         # drawn at 2x then reduced, for smooth edges

def C(h):
    h = str(h).lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

class Canvas:
    def __init__(self, w_ref, h_ref, bg='FFFFFF', transparent=False):
        self.wr, self.hr = w_ref, h_ref
        self.k = DPI_SCALE * SS
        size = (round(w_ref * self.k), round(h_ref * self.k))
        self.im = Image.new('RGBA', size, (0, 0, 0, 0) if transparent else C(bg) + (255,))
        self.d = ImageDraw.Draw(self.im)
    def p(self, *v): return [x * self.k for x in v]
    def rect(self, x, y, w, h, fill=None, outline=None, width=0, radius=0):
        box = self.p(x, y, x + w, y + h)
        kw = dict(fill=C(fill) if fill else None, outline=C(outline) if outline else None, width=round(width * self.k))
        if radius: self.d.rounded_rectangle(box, radius=radius * self.k, **kw)
        else: self.d.rectangle(box, **kw)
    def ellipse(self, x, y, w, h, fill=None, outline=None, width=0):
        self.d.ellipse(self.p(x, y, x + w, y + h), fill=C(fill) if fill else None, outline=C(outline) if outline else None, width=round(width * self.k))
    def poly(self, pts, fill=None, outline=None, width=0):
        pts = [tuple(self.p(a, b)) for a, b in pts]
        if fill: self.d.polygon(pts, fill=C(fill))
        if outline: self.d.line(pts + [pts[0]], fill=C(outline), width=round(width * self.k), joint='curve')
    def line(self, pts, color, width=1, dash=None):
        pts = [tuple(self.p(a, b)) for a, b in pts]
        if not dash: self.d.line(pts, fill=C(color), width=max(1, round(width * self.k)), joint='curve'); return
        on, off = dash
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            L = math.hypot(x2 - x1, y2 - y1); t = 0; step = (on + off) * self.k
            while t < L:
                a, b = t / L, min(t + on * self.k, L) / L
                if dash == (0, 0): break
                if on <= width:  # dots
                    cx, cy = x1 + (x2 - x1) * a, y1 + (y2 - y1) * a; r = width * self.k / 2
                    self.d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=C(color))
                else:
                    self.d.line([(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a), (x1 + (x2 - x1) * b, y1 + (y2 - y1) * b)], fill=C(color), width=max(1, round(width * self.k)))
                t += step
    def bezier(self, *ctrl, n=80):
        """Cubic curve points through control points (x0,y0),(x1,y1),(x2,y2),(x3,y3), chained."""
        out = []
        for s in range(0, len(ctrl) - 1, 3):
            p0, p1, p2, p3 = ctrl[s:s + 4]
            for i in range(n + 1):
                t = i / n; u = 1 - t
                out.append((u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
                            u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1]))
        return out
    def blob(self, cx, cy, rx, ry, fill, seed=1, wobble=.12, rot=0):
        rnd = random.Random(seed); k = 7
        amps = [1 + rnd.uniform(-wobble, wobble) for _ in range(k)]
        pts = []
        for i in range(240):
            a = 2 * math.pi * i / 240
            # smooth radius from k random amplitudes (cosine interpolation)
            f = a / (2 * math.pi) * k; j = int(f) % k; t = f - int(f); t = (1 - math.cos(t * math.pi)) / 2
            r = amps[j] * (1 - t) + amps[(j + 1) % k] * t
            x, y = rx * r * math.cos(a), ry * r * math.sin(a)
            pts.append((cx + x * math.cos(rot) - y * math.sin(rot), cy + x * math.sin(rot) + y * math.cos(rot)))
        self.poly(pts, fill=fill)
    def dots(self, gap, color, r=1.3, x0=0, y0=0):
        y = y0 + gap / 2
        while y < self.hr:
            x = x0 + gap / 2
            while x < self.wr:
                self.ellipse(x - r, y - r, 2 * r, 2 * r, fill=color); x += gap
            y += gap
    def photo(self, path, x, y, w, h, radius=0, veil=None, alpha=.5):
        ph = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
        W, H = round(w * self.k), round(h * self.k)
        ph = ImageOps.fit(ph, (W, H), Image.LANCZOS)
        if veil: ph = Image.blend(ph, Image.new('RGB', (W, H), C(veil)), alpha)
        mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, W, H], radius=radius * self.k, fill=255)
        self.im.paste(ph, (round(x * self.k), round(y * self.k)), mask)
    def text(self, s, x, y, size, color, bold=False, mono=False, anchor='mm', rot=0):
        names = (['LiberationMono-Bold.ttf', 'DejaVuSansMono-Bold.ttf'] if mono else ['LiberationSans-Bold.ttf', 'DejaVuSans-Bold.ttf']) if bold else \
                (['LiberationMono-Regular.ttf', 'DejaVuSansMono.ttf'] if mono else ['LiberationSans-Regular.ttf', 'DejaVuSans.ttf'])
        font = None
        for n in names:
            for root in ['/usr/share/fonts/truetype/liberation', '/usr/share/fonts/truetype/liberation2', '/usr/share/fonts/truetype/dejavu']:
                if os.path.exists(os.path.join(root, n)): font = ImageFont.truetype(os.path.join(root, n), round(size * self.k)); break
            if font: break
        font = font or ImageFont.load_default()
        if not rot: self.d.text(tuple(self.p(x, y)), s, font=font, fill=C(color), anchor=anchor); return
        layer = Image.new('RGBA', self.im.size, (0, 0, 0, 0)); ImageDraw.Draw(layer).text(tuple(self.p(x, y)), s, font=font, fill=C(color) + (255,), anchor=anchor)
        layer = layer.rotate(rot, center=tuple(self.p(x, y)), resample=Image.BICUBIC); self.im.alpha_composite(layer)
    def save(self, path):
        out = self.im.resize((round(self.wr * DPI_SCALE), round(self.hr * DPI_SCALE)), Image.LANCZOS)
        if out.mode == 'RGBA' and out.getextrema()[3][0] == 255: out = out.convert('RGB')
        out.save(path); return path

# ---------------- icons (simple line drawings, drawn by us) ----------------
def icon(cv, name, x, y, s, color, width=None):
    w = width or s * .045
    P = lambda pts: [(x + a * s, y + b * s) for a, b in pts]
    if name == 'stethoscope':
        cv.line(cv.bezier(*P([(.25, .12), (.25, .5), (.25, .62), (.45, .66)]), n=40), color, w)
        cv.line(cv.bezier(*P([(.65, .12), (.65, .5), (.65, .62), (.45, .66)]), n=40), color, w)
        cv.line(cv.bezier(*P([(.45, .66), (.45, .9), (.75, .95), (.78, .7)]), n=40), color, w)
        for a, b, r in [(.25, .1, .035), (.65, .1, .035)]: cv.ellipse(x + (a - r) * s, y + (b - r) * s, 2 * r * s, 2 * r * s, fill=color)
        cv.ellipse(x + .7 * s, y + .55 * s, .16 * s, .16 * s, outline=color, width=w)
    elif name == 'heart':
        pts = cv.bezier(*P([(.5, .9), (.1, .62), (0, .35), (.12, .2), (.25, .05), (.45, .12), (.5, .28),
                             (.55, .12), (.75, .05), (.88, .2), (1, .35), (.9, .62), (.5, .9)]), n=30)
        cv.line(pts, color, w)
    elif name == 'brain':
        cv.line(cv.bezier(*P([(.5, .15), (.3, 0), (.05, .15), (.12, .38), (-.05, .55), (.12, .82), (.3, .78), (.4, .95), (.5, .85), (.5, .85)]), n=30), color, w)
        cv.line(cv.bezier(*P([(.5, .15), (.7, 0), (.95, .15), (.88, .38), (1.05, .55), (.88, .82), (.7, .78), (.6, .95), (.5, .85), (.5, .85)]), n=30), color, w)
        cv.line(P([(.5, .15), (.5, .85)]), color, w * .8)
    elif name == 'ecg':
        cv.line(P([(0, .55), (.3, .55), (.38, .4), (.45, .7), (.52, .15), (.6, .85), (.66, .55), (1, .55)]), color, w)
    elif name == 'pill':
        cv.rect(x + .2 * s, y + .35 * s, .6 * s, .3 * s, outline=color, width=w, radius=.15 * s)
        cv.line(P([(.5, .35), (.5, .65)]), color, w)
    elif name == 'cross':
        cv.rect(x + .38 * s, y + .12 * s, .24 * s, .76 * s, outline=color, width=w, radius=.04 * s)
        cv.rect(x + .12 * s, y + .38 * s, .76 * s, .24 * s, outline=color, width=w, radius=.04 * s)
        cv.rect(x + .38 * s + w, y + .38 * s + w, .24 * s - 2 * w, .24 * s - 2 * w, fill=cv_bg(cv))
    elif name == 'lungs':
        cv.line(P([(.5, .08), (.5, .42)]), color, w)
        cv.line(P([(.5, .42), (.38, .5)]), color, w); cv.line(P([(.5, .42), (.62, .5)]), color, w)
        cv.line(cv.bezier(*P([(.42, .3), (.2, .28), (.08, .6), (.1, .85), (.12, .95), (.4, .92), (.44, .78), (.46, .62), (.45, .45), (.42, .3)]), n=30), color, w)
        cv.line(cv.bezier(*P([(.58, .3), (.8, .28), (.92, .6), (.9, .85), (.88, .95), (.6, .92), (.56, .78), (.54, .62), (.55, .45), (.58, .3)]), n=30), color, w)
    elif name == 'scalpel':
        cv.line(P([(.12, .88), (.55, .45)]), color, w * 1.6)
        cv.line(cv.bezier(*P([(.55, .45), (.7, .2), (.86, .1), (.92, .12), (.9, .22), (.78, .38), (.55, .45)]), n=30), color, w)
    elif name == 'bone':
        for a, b in [(.22, .22), (.12, .32), (.78, .68), (.68, .78)]: cv.ellipse(x + (a - .1) * s, y + (b - .1) * s, .2 * s, .2 * s, outline=color, width=w)
        cv.line(P([(.26, .34), (.66, .74)]), color, w); cv.line(P([(.34, .26), (.74, .66)]), color, w)
    elif name == 'eye':
        cv.line(cv.bezier(*P([(.05, .5), (.3, .15), (.7, .15), (.95, .5)]), n=30), color, w)
        cv.line(cv.bezier(*P([(.05, .5), (.3, .85), (.7, .85), (.95, .5)]), n=30), color, w)
        cv.ellipse(x + .37 * s, y + .37 * s, .26 * s, .26 * s, outline=color, width=w); cv.ellipse(x + .46 * s, y + .46 * s, .08 * s, .08 * s, fill=color)
    elif name == 'bottle':
        cv.rect(x + .32 * s, y + .35 * s, .36 * s, .55 * s, outline=color, width=w, radius=.08 * s)
        cv.rect(x + .38 * s, y + .25 * s, .24 * s, .1 * s, outline=color, width=w, radius=.02 * s)
        cv.line(cv.bezier(*P([(.42, .25), (.42, .08), (.58, .08), (.58, .25)]), n=20), color, w)
        for k in (.5, .62, .74): cv.line(P([(.32, k), (.44, k)]), color, w * .7)
    elif name == 'kidney':
        cv.line(cv.bezier(*P([(.42, .1), (.6, .05), (.78, .12), (.74, .3), (.71, .4), (.56, .42), (.56, .5), (.56, .58), (.71, .6), (.74, .7),
                               (.78, .88), (.6, .95), (.42, .9), (.18, .84), (.1, .66), (.1, .5), (.1, .32), (.2, .14), (.42, .1)]), n=24), color, w)
        cv.line(cv.bezier(*P([(.56, .5), (.72, .5), (.82, .62), (.86, .92)]), n=20), color, w)
ICONS = ['stethoscope', 'heart', 'brain', 'ecg', 'pill', 'cross', 'lungs', 'scalpel', 'bone', 'eye', 'bottle', 'kidney']
# suggested icon per rotation (Claude picks one only if the student wants rotation pictures)
ROTATION_ICONS = {'internal medicine': 'stethoscope', 'family medicine': 'stethoscope', 'cardiology': 'heart', 'neurology': 'brain',
  'psychiatry': 'brain', 'emergency': 'ecg', 'pulmonology': 'lungs', 'respiratory': 'lungs', 'surgery': 'scalpel',
  'orthopedics': 'bone', 'orthopaedics': 'bone', 'ophthalmology': 'eye', 'pediatrics': 'bottle', 'paediatrics': 'bottle',
  'obstetrics': 'bottle', 'nephrology': 'kidney', 'urology': 'kidney', 'pharmacology': 'pill', 'critical care': 'ecg'}
def cv_bg(cv): return '%02X%02X%02X' % cv.im.getpixel((1, 1))[:3]

def tab(cv, idx, total, color, text_color='FFFFFF', label=''):
    """Edge tab on the right that moves down for each section."""
    h, gap, top = 96, 14, 150
    per = max(1, int((cv.hr - top - 120) // (h + gap)))
    y = top + (idx % per) * (h + gap)
    cv.rect(cv.wr - 62, y, 80, h, fill=color, radius=10)
    if label: cv.text(label, cv.wr - 31, y + h / 2, 18, text_color, bold=True)
    return y

def roman(n):
    out = ''
    for v, s in [(10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]:
        while n >= v: out += s; n -= v
    return out
