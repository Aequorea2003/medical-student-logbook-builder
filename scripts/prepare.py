"""Step 1 of every build: resolve the style and colours, draw the pictures, write build/theme.json.
Usage: python3 prepare.py /abs/path/config.json
Writes next to config.json: build/theme.json, build/cover.png, build/divider_NN.png, build/header.png, build/paper.png"""
import json, os, sys, copy, re
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import palette as PAL
from art import Canvas, icon, tab, roman, REF_W, REF_H

STYLES = os.path.join(HERE, '..', 'styles')

def load_style(cfg, base):
    s = cfg.get('style', 'clean-minimal')
    def read(name):
        name = str(name)
        for p in [os.path.join(base, name), os.path.join(STYLES, name), os.path.join(STYLES, name + '.json'),
                  os.path.join(STYLES, name.lower().replace(' & ', '-').replace(' ', '-') + '.json')]:
            if os.path.isfile(p): return json.load(open(p))
        raise SystemExit(f'Style not found: {name}. Available: ' + ', '.join(f[:-5] for f in sorted(os.listdir(STYLES)) if not f.startswith('_')))
    if isinstance(s, dict):  # mix styles: {"base": "editorial", "cover": "soft-cute", "divider": "...", "form": "...", "header": "wave"}
        st = read(s.get('base', 'clean-minimal'))
        for part in ('cover', 'divider', 'form'):
            if s.get(part): st[part] = read(s[part])[part]
        for k, v in s.items():
            if k not in ('base', 'cover', 'divider', 'form'): st[k] = v
        return st
    return read(s)

def deep_merge(a, b):
    for k, v in (b or {}).items():
        if isinstance(v, dict) and isinstance(a.get(k), dict): deep_merge(a[k], v)
        else: a[k] = v
    return a

class Colors:
    FIXED = {'white': 'FFFFFF', 'black': '111111', 'grey': '7A7A7A', 'grey2': '9A9A9A', 'lightgrey': 'D9D9D9'}
    def __init__(self, pal, paper): self.p = pal; self.paper = paper
    def __call__(self, ref):
        if ref is None: return None
        ref = str(ref)
        if ref.startswith('mix:'):
            _, a, t, *o = ref.split(':'); return PAL.mix(self(a), float(t), self(o[0]) if o else 'FFFFFF')
        if ref.startswith('#'): return ref[1:].upper()
        if re.fullmatch(r'[0-9A-Fa-f]{6}', ref): return ref.upper()
        if ref == 'paper': return self.paper
        if ref == 'onmain': return 'FFFFFF' if PAL.contrast('FFFFFF', self.p['main']) >= 3 else self.p['head']
        if ref == 'faint': return PAL.mix(self.p['main'], .84)
        if ref.startswith('set') and ref[3:].isdigit(): return self.p['set'][int(ref[3:]) % 5]
        if ref in self.FIXED: return self.FIXED[ref]
        return self.p.get(ref, '7A7A7A')

def fields(cfg):
    year = cfg.get('year', '')
    uni = cfg.get('university', '')
    parts = [x.strip() for x in re.split(r'\s+·\s+|\s+-\s+|,\s+', uni, maxsplit=1)] if uni else ['', '']
    kicker = cfg.get('coverKicker', '')
    ys = re.findall(r'\d{4}', year)
    start, weeks = cfg.get('blockStart', ''), cfg.get('weeks')
    dates = '__ / __  —  __ / __'
    return {
        'kicker': kicker, 'title': cfg.get('coverTitle', 'Logbook'), 'name': cfg.get('studentName', ''), 'id': cfg.get('studentId', ''),
        'group': cfg.get('group', ''), 'uni': uni, 'uni1': parts[0], 'uni2': parts[1] if len(parts) > 1 else '', 'year': year,
        'yearShort': '/'.join(y[2:] for y in ys) if ys else '', 'yearDots': '·'.join(y[2:] for y in ys) if ys else '',
        'abbr': ''.join(w[0] for w in re.findall(r'[A-Za-z]+', kicker) if w.lower() not in ('and', 'of', '&'))[:3].upper() or 'LB',
        'dates': cfg.get('dates', dates)}

def num_label(i, style):
    return {'digits': f'{i:02d}', 'plain': str(i), 'roman': roman(i), 'none': ''}.get(style, f'{i:02d}')

def fill_text(t, f):
    """Replace {field}; drop ' · ' parts whose field is empty."""
    def one(s):
        keys = re.findall(r'{(\w+)}', s)
        if any(not str(f.get(k, '')).strip() for k in keys): return None
        return re.sub(r'{(\w+)}', lambda m: str(f.get(m.group(1), '')), s)
    out = []
    for line in str(t).split('\n'):
        segs = [one(x) for x in line.split(' · ')]
        segs = [x for x in segs if x]
        if segs: out.append(' · '.join(segs))
    return '\n'.join(out)

def shapes(cv, items, col, flags, f, sx=1, sy=1):
    su = min(sx, sy)
    X = lambda v: v * sx; Y = lambda v: v * sy
    for s in items:
        cond = s.get('if')
        if cond and not flags.get(cond): continue
        if 'rect' in s:
            x, y, w, h = s['rect']; cv.rect(X(x), Y(y), X(w), Y(h), fill=col(s.get('fill')), outline=col(s.get('outline')), width=s.get('width', 0), radius=s.get('radius', 0))
        elif 'ellipse' in s:
            x, y, w, h = s['ellipse']; cv.ellipse(X(x), Y(y), w * su, h * su, fill=col(s.get('fill')), outline=col(s.get('outline')), width=s.get('width', 0))
        elif 'blob' in s:
            cx, cy, rx, ry = s['blob']; cv.blob(X(cx), Y(cy), rx * su, ry * su, col(s['fill']), seed=s.get('seed', 1), wobble=s.get('wobble', .12))
        elif 'line' in s:
            cv.line([(X(a), Y(b)) for a, b in s['line']], col(s['color']), s.get('width', 1), tuple(s['dash']) if s.get('dash') else None)
        elif 'curve' in s:
            pts = cv.bezier(*[(X(a), Y(b)) for a, b in s['curve']])
            if s.get('close') or s.get('fill'): cv.poly(pts, fill=col(s.get('fill')))
            else: cv.line(pts, col(s['color']), s.get('width', 1))
        elif 'poly' in s:
            cv.poly([(X(a), Y(b)) for a, b in s['poly']], fill=col(s.get('fill')), outline=col(s.get('outline')), width=s.get('width', 0))
        elif 'dots' in s:
            cv.dots(s['dots'], col(s['color']), s.get('r', 1.3))
        elif 'icon' in s:
            name = f.get('icon') if s['icon'] == '{icon}' else s['icon']
            if name: x, y, size = s['box']; icon(cv, name, X(x), Y(y), size * su, col(s.get('color', 'main')))
        elif 'draw_text' in s:
            t = fill_text(s['draw_text'], f)
            if t: cv.text(t, X(s['at'][0]), Y(s['at'][1]), s.get('size', 14), col(s.get('color', 'ink')), bold=s.get('bold'), mono=s.get('mono'), rot=s.get('rot', 0))
        elif 'hearts' in s:
            n = int(flags.get('needN') or 0)
            if not n or n > 12: continue
            cx, y, size, gap = s['hearts']; total = n * size + (n - 1) * gap
            for i in range(n): icon(cv, 'heart', X(cx) - total / 2 + i * (size + gap), Y(y), size, col(s.get('color', 'mid')), width=2.2)

def main(cfg_path):
    cfg_path = os.path.abspath(cfg_path); base = os.path.dirname(cfg_path)
    cfg = json.load(open(cfg_path))
    st = deep_merge(load_style(cfg, base), cfg.get('styleOverrides'))
    headers = json.load(open(os.path.join(STYLES, '_headers.json')))
    pal = PAL.resolve(cfg, base, st.get('defaults'))
    ink_saver = cfg.get('print', {}).get('inkSaver')
    if st.get('softShapes') and pal['type'] != 'pastel':   # light styles keep light shapes whatever the colours
        pal['set'] = [PAL.mix(c, .5) for c in pal['set']]
    if ink_saver:   # no big coloured areas: white pages, shapes drawn as outlines
        for part in ('cover', 'divider'):
            st[part].pop('bg', None)
            for sh in st[part].get('shapes', []):
                if sh.get('fill') and not sh.get('if') == 'need':
                    area = (sh.get('rect') or [0, 0, 999, 999])[2] * (sh.get('rect') or [0, 0, 999, 999])[3] if 'rect' in sh else 99999
                    if area > 4000: sh['outline'] = sh.get('outline') or sh['fill']; sh['width'] = sh.get('width') or 2; sh['fill'] = None
        st['paper'] = 'white'; st.pop('paperDots', None)
    paper = 'FFFFFF' if ink_saver else (st.get('paper') if st.get('paper') not in (None, 'white') else 'FFFFFF')
    col = Colors(pal, paper)
    out = os.path.join(base, 'build'); os.makedirs(out, exist_ok=True)
    land = cfg.get('orientation', 'portrait') == 'landscape'
    W, H = (REF_H, REF_W) if land else (REF_W, REF_H)
    sx, sy = W / REF_W, H / REF_H
    f = fields(cfg); f['icon'] = (cfg.get('cover') or {}).get('icon', st['cover'].get('icon'))
    import art as ART
    def auto_icon(v):
        if v != 'auto': return v
        k = (cfg.get('coverKicker') or '').lower()
        return next((ic for name, ic in ART.ROTATION_ICONS.items() if name in k), 'stethoscope')
    f['icon'] = auto_icon(f['icon'])
    assets = {}

    # paper (page background for every page, if the style uses paper)
    if paper != 'FFFFFF' or st.get('paperDots'):
        cv = Canvas(W, H, paper)
        if st.get('paperDots') and not ink_saver: cv.dots(st['paperDots']['gap'], col(st['paperDots']['color']))
        assets['paper'] = cv.save(os.path.join(out, 'paper.png'))
        cv = Canvas(REF_H, REF_W, paper)   # landscape pages (attendance)
        if st.get('paperDots') and not ink_saver: cv.dots(st['paperDots']['gap'], col(st['paperDots']['color']))
        assets['paperLand'] = cv.save(os.path.join(out, 'paper_land.png'))

    # cover
    cc = cfg.get('cover') or {}
    photo = os.path.join(base, cc['photo']) if cc.get('photo') else None
    mode = cc.get('photoMode', 'full' if st['cover'].get('fullPhoto') else 'framed')
    if mode == 'full' and not st['cover'].get('fullPhoto'): mode = 'framed'
    bg = col(st['cover'].get('bg', 'paper'))
    cv = Canvas(W, H, bg)
    if st.get('paperDots') and not ink_saver and 'bg' not in st['cover']: cv.dots(st['paperDots']['gap'], col(st['paperDots']['color']))
    flags = {'photo': bool(photo), 'nophoto': not photo, 'group': bool(f['group']), 'year': bool(f['year']), 'logos': bool(cc.get('logos'))}
    if photo and mode == 'full': cv.photo(photo, 0, 0, W, H, veil=pal['ink'], alpha=.5)
    shapes(cv, st['cover'].get('shapes', []), col, flags, f, sx, sy)
    has_icon_shape = any(sh.get('icon') == '{icon}' for sh in st['cover'].get('shapes', []))
    if f.get('icon') and not has_icon_shape and st['cover'].get('iconBox') and not photo and not cc.get('logos'):
        x, y, size = st['cover']['iconBox'][:3]
        icon(cv, f['icon'], x * sx, y * sy, size, col(st['cover']['iconBox'][3] if len(st['cover']['iconBox']) > 3 else 'main'))
    if photo and mode == 'framed':
        x, y, w, h, *r = st['cover']['photoBox']; cv.photo(photo, x * sx, y * sy, w * sx, h * sy, radius=(r or [0])[0])
    assets['cover'] = cv.save(os.path.join(out, 'cover.png'))
    logos = []
    if cc.get('logos'):
        from PIL import Image
        x, y, w, h = st['cover']['logoBox']; paths = [os.path.join(base, p) for p in cc['logos']][:3]
        sizes = [Image.open(p).size for p in paths]; gap = 24
        hh = h; ws = [hh * a / b for a, b in sizes]
        while sum(ws) + gap * (len(ws) - 1) > w: hh *= .92; ws = [hh * a / b for a, b in sizes]
        left = st['form'].get('titleAlign') == 'left' and st['cover'].get('logoAlign', 'auto') != 'center'
        cx = x if left else x + (w - sum(ws) - gap * (len(ws) - 1)) / 2
        for p, lw in zip(paths, ws): logos.append({'path': p, 'x': cx * sx, 'y': (y + (h - hh) / 2) * sy, 'w': lw, 'h': hh}); cx += lw + gap

    # dividers
    dv = cfg.get('dividers') or {}
    numstyle = dv.get('number', st['divider'].get('number', 'digits'))
    secs = [s for s in cfg.get('sections', [])]
    shown = [s for s in secs if s.get('divider', True)]
    divs = []
    for i, s in enumerate(shown, 1):
        need = s.get('need') or s.get('required')
        flags = {'need': bool(need), 'needN': need, 'subtitle': bool(s.get('subtitle')), 'photo': bool(s.get('photo'))}
        dbg = col(st['divider'].get('bg', 'paper'))
        cv = Canvas(W, H, dbg)
        if st.get('paperDots') and not ink_saver and 'bg' not in st['divider']: cv.dots(st['paperDots']['gap'], col(st['paperDots']['color']))
        shapes(cv, st['divider'].get('shapes', []), col, flags, f, sx, sy)
        x, y, w, h = st['divider'].get('decorBox', [337, 250, 120, 120])
        ic = auto_icon(s.get('icon') or dv.get('icon') or '')
        if s.get('photo'):
            cv.photo(os.path.join(base, s['photo']), x * sx - w * .6, y * sy, w * 2.2, h, radius=6)
        elif ic and ic in ART.ICONS:
            icon(cv, ic, x * sx, y * sy, w, col(st['divider'].get('decorColor', 'main')))
        if dv.get('tabs') or st['divider'].get('tab'):
            tab(cv, i - 1, len(shown), col('accent' if st['divider'].get('tab') else 'main'), 'FFFFFF', num_label(i, 'digits'))
        p = cv.save(os.path.join(out, f'divider_{i:02d}.png'))
        divs.append({'img': p, 'num': num_label(i, numstyle), 'title': s.get('title', ''), 'subtitle': s.get('subtitle', ''), 'need': need or ''})

    # header for content pages
    hname = cfg.get('header', st.get('header', 'none'))
    hd = copy.deepcopy(headers.get(hname, headers['none']))
    if hd['h']:
        cv = Canvas(W, hd['h'] if hd['h'] < 1000 else H, 'FFFFFF', transparent=True)
        shapes(cv, hd['shapes'], col, {}, f, sx, 1)
        assets['header'] = cv.save(os.path.join(out, 'header.png'))
        if assets.get('paper'):   # paper with the header drawn on it, for the first page of each form
            from PIL import Image
            pf = Image.open(assets['paper']).convert('RGBA'); hd_im = Image.open(assets['header']).convert('RGBA')
            pf.alpha_composite(hd_im, (0, 0)); pf.convert('RGB').save(os.path.join(out, 'paper_first.png')); assets['paperFirst'] = os.path.join(out, 'paper_first.png')

    if cfg.get('backCover'):
        bgc = col(st['cover'].get('bg', 'paper')); bgc = col('soft') if bgc == 'FFFFFF' else bgc
        assets['back'] = Canvas(W, H, bgc).save(os.path.join(out, 'back.png'))

    theme = {'style': st, 'header': hd, 'headerName': hname, 'palette': pal, 'paper': paper, 'fields': f, 'dividers': divs, 'logos': logos,
             'coverBg': col(st['cover'].get('bg', 'paper')), 'dividerBg': col(st['divider'].get('bg', 'paper')), 'inkSaver': bool(ink_saver),
             'assets': assets, 'coverOnPhoto': bool(photo and mode == 'full'), 'size': {'w': W, 'h': H, 'landscape': land},
             'colors': {k: col(k) for k in ['ink', 'main', 'mid', 'accent', 'soft', 'wash', 'head', 'subtext', 'line', 'grey', 'grey2', 'lightgrey', 'white', 'black', 'faint', 'onmain', 'paper', 'set0', 'set1', 'set2', 'set3', 'set4']}}
    # resolve every colour reference used by text, so build.js needs no colour logic
    refs = set()
    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k in ('color', 'boxColor', 'subColor', 'lineColor', 'decorColor', 'fill', 'outline') and isinstance(v, str): refs.add(v)
                walk(v)
        elif isinstance(o, list): [walk(x) for x in o]
    walk(st); walk(hd)
    for r in refs: theme['colors'][r] = col(r)
    json.dump(theme, open(os.path.join(out, 'theme.json'), 'w'), indent=1)
    print('style:', st['name'], '| colours:', pal['type'], '| header:', hname, '| dividers:', len(divs))

if __name__ == '__main__': main(sys.argv[1])
