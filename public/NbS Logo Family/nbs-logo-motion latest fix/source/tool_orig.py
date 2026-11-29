"""Parse Abdan's original NbS Tool mark SVG (absolute M/L/H/V/C/Z) and expose it in the family's
80-unit mark coordinate system: scaled SVG path data, Lottie bezier shapes and shapely silhouettes."""
import re, os
from shapely.geometry import Polygon
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'nbs-tool-mark-original.svg')

def parse_d(d):
    toks = re.findall(r'[MLHVCZmlhvcz]|-?\d*\.?\d+(?:e-?\d+)?', d)
    subs = []; cur = None; i = 0; cmd = None; x = y = 0.0
    def num():
        nonlocal i; v = float(toks[i]); i += 1; return v
    while i < len(toks):
        t = toks[i]
        if re.match(r'[A-Za-z]', t): cmd = t; i += 1
        if cmd == 'M':
            x, y = num(), num(); cur = {'start': (x, y), 'segs': [], 'closed': False}; subs.append(cur); cmd = 'L'
        elif cmd == 'L':
            nx, ny = num(), num(); cur['segs'].append(('L', (nx, ny))); x, y = nx, ny
        elif cmd == 'H':
            nx = num(); cur['segs'].append(('L', (nx, y))); x = nx
        elif cmd == 'V':
            ny = num(); cur['segs'].append(('L', (x, ny))); y = ny
        elif cmd == 'C':
            c1 = (num(), num()); c2 = (num(), num()); p = (num(), num())
            cur['segs'].append(('C', c1, c2, p)); x, y = p
        elif cmd in ('Z', 'z'):
            cur['closed'] = True; x, y = cur['start']; cmd = None
        else:
            raise ValueError(f'unsupported command {cmd}')
    return subs

def load():
    s = open(SRC).read()
    out = []
    for attrs in re.findall(r'<path ([^>]*)/>', s):
        d = re.search(r'\bd="([^"]+)"', attrs).group(1)
        fill = re.search(r'fill="([^"]+)"', attrs).group(1)
        out.append((parse_d(d), fill))
    return out

def sample(sub, n=10):
    pts = [sub['start']]; p0 = sub['start']
    for sg in sub['segs']:
        if sg[0] == 'L': pts.append(sg[1]); p0 = sg[1]
        else:
            _, c1, c2, p = sg
            for k in range(1, n + 1):
                t = k / n; mt = 1 - t
                pts.append((mt**3*p0[0] + 3*mt*mt*t*c1[0] + 3*mt*t*t*c2[0] + t**3*p[0],
                            mt**3*p0[1] + 3*mt*mt*t*c1[1] + 3*mt*t*t*c2[1] + t**3*p[1]))
            p0 = p
    return pts

PATHS = load()
STRAY = {8, 13}   # two sub-pixel specks ~45 px below the mark in the source file (area < 0.01); dropped
PATHS = [(([] if i in STRAY else subs), f) for i, (subs, f) in enumerate(PATHS)]
# layer membership by drawing order in the original file
LAYERS = {'nature': list(range(0, 39)), 'people': [39, 40], 'climate': [41, 42, 43, 44]}

_all = []
for subs, f in PATHS:
    for sb in subs:
        pts = sample(sb)
        if len(pts) >= 3: _all.extend(pts)
xs = [p[0] for p in _all]; ys = [p[1] for p in _all]
BX0, BY0, BX1, BY1 = min(xs), min(ys), max(xs), max(ys)
SCALE = 80.0 / (BX1 - BX0)                  # family system: mark is 80 units wide
MARK_H = (BY1 - BY0) * SCALE

def T(p): return ((p[0] - BX0) * SCALE, (p[1] - BY0) * SCALE)

def fmt(v):
    s = f'{v:.2f}'.rstrip('0').rstrip('.'); return '0' if s in ('-0', '') else s

def d_scaled(subs, dx=0.0, dy=0.0):
    out = []
    for sb in subs:
        x, y = T(sb['start']); out.append(f'M{fmt(x+dx)} {fmt(y+dy)}')
        for sg in sb['segs']:
            if sg[0] == 'L':
                x, y = T(sg[1]); out.append(f'L{fmt(x+dx)} {fmt(y+dy)}')
            else:
                a, b, c = T(sg[1]), T(sg[2]), T(sg[3])
                out.append(f'C{fmt(a[0]+dx)} {fmt(a[1]+dy)} {fmt(b[0]+dx)} {fmt(b[1]+dy)} {fmt(c[0]+dx)} {fmt(c[1]+dy)}')
        if sb['closed']: out.append('Z')
    return ''.join(out)

def lottie_shapes(subs, S=1.0, dx=0.0, dy=0.0):
    """bezier shapes in Lottie form (vertices + relative tangents)."""
    res = []
    for sb in subs:
        segs = list(sb['segs'])
        st = sb['start']
        # close explicitly
        last = segs[-1][1] if segs and segs[-1][0] == 'L' else (segs[-1][3] if segs else st)
        if abs(last[0] - st[0]) > 1e-6 or abs(last[1] - st[1]) > 1e-6:
            segs.append(('L', st))
        verts = [st] + [(sg[1] if sg[0] == 'L' else sg[3]) for sg in segs[:-1]]
        n = len(verts)
        if n < 2: continue
        vi = [[0, 0] for _ in range(n)]; vo = [[0, 0] for _ in range(n)]
        for k, sg in enumerate(segs):
            if sg[0] == 'C':
                a, b = k, (k + 1) % n
                vo[a] = [sg[1][0] - verts[a][0], sg[1][1] - verts[a][1]]
                vi[b] = [sg[2][0] - verts[b][0], sg[2][1] - verts[b][1]]
        k_ = SCALE * S
        def P(p): x, y = T(p); return [round(x * S + dx, 2), round(y * S + dy, 2)]
        res.append({'v': [P(v) for v in verts], 'i': [[round(a * k_, 2), round(b * k_, 2)] for a, b in vi],
                    'o': [[round(a * k_, 2), round(b * k_, 2)] for a, b in vo], 'c': True})
    return res

def silhouette(layer, dy=0.0):
    polys = []
    for idx in LAYERS[layer]:
        for sb in PATHS[idx][0]:
            pts = [T(p) for p in sample(sb, 16)]
            pts = [(x, y + dy) for x, y in pts]
            if len(pts) >= 3:
                pg = Polygon(pts).buffer(0)
                if not pg.is_empty: polys.append(pg)
    u = unary_union(polys)
    # fill internal holes: silhouette only
    if u.geom_type == 'Polygon': return Polygon(u.exterior)
    return unary_union([Polygon(g.exterior) for g in u.geoms])

if __name__ == '__main__':
    print('bbox', BX0, BY0, BX1, BY1, 'scale', SCALE, 'mark h', MARK_H)
    for k in LAYERS: print(k, silhouette(k).bounds)
