"""Build Lottie JSON for the three chosen NbS logos.
  icon  : 480x480, 60fps. markers: intro (0-60), hover (60-150). Rest pose at 60 and 150.
  reveal: 1920x1080, 60fps, mark intro + slide + wordmark letters. Used to render the sound video too.
"""
import os, sys, json, math
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE)); sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'orig'))
import gen as G
import gen2 as G2
from shapely.geometry import Polygon, LineString
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb

C, SH = G.C, G2.SHADE
FR = 60

def rgb(h):
    h = h.lstrip('#'); return [round(int(h[i:i + 2], 16) / 255, 4) for i in (0, 2, 4)] + [1]

# ---------- easing ----------
EASE = dict(
    out=({'x': [0.22], 'y': [1]}, {'x': [0.33], 'y': [0]}),      # (i of next, o of this)
    inout=({'x': [0.65], 'y': [1]}, {'x': [0.35], 'y': [0]}),
    inn=({'x': [0.9], 'y': [1]}, {'x': [0.5], 'y': [0]}),
    lin=({'x': [1], 'y': [1]}, {'x': [0], 'y': [0]}),
)

def anim(keys, ease='out'):
    """keys: list of (t, value[, ease_to_next]). value list or scalar."""
    if len(keys) == 1:
        v = keys[0][1]; return {'a': 0, 'k': v}
    out = []
    for n, k in enumerate(keys):
        t, v = k[0], k[1]
        e = k[2] if len(k) > 2 else ease
        kf = {'t': t, 's': v if isinstance(v, list) else [v]}
        if n < len(keys) - 1:
            i, o = EASE[e]; kf['i'] = i; kf['o'] = o
        out.append(kf)
    return {'a': 1, 'k': out}

def static(v): return {'a': 0, 'k': v}

def tr(p=None, o=None, s=None, a=None, r=None):
    return {'o': o or static(100), 'r': r or static(0), 'p': p or static([0, 0, 0]),
            'a': a or static([0, 0, 0]), 's': s or static([100, 100, 100])}

# ---------- geometry -> lottie ----------
def ring_shape(coords, S, ox, oy):
    pts = list(coords)[:-1]
    v = [[round(x * S + ox, 2), round(y * S + oy, 2)] for x, y in pts]
    z = [[0, 0] for _ in v]
    return {'i': z, 'o': [list(p) for p in z], 'v': v, 'c': True}

def geom_shapes(g, S, ox, oy):
    polys = [g] if g.geom_type == 'Polygon' else [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon']
    out = []
    for p in polys:
        if p.is_empty: continue
        out.append(ring_shape(p.exterior.coords, S, ox, oy))
        for r in p.interiors: out.append(ring_shape(r.coords, S, ox, oy))
    return out

def group(name, paths, fill, extra=(), rule=2):
    it = [{'ty': 'sh', 'nm': f'{name}-path-{i}', 'ks': p if isinstance(p, dict) and 'a' in p else static(p)} for i, p in enumerate(paths)]
    it += [{'ty': 'fl', 'nm': 'fill', 'c': static(rgb(fill)), 'o': static(100), 'r': rule}]
    it += list(extra)
    it.append({'ty': 'tr', 'p': static([0, 0]), 'a': static([0, 0]), 's': static([100, 100]), 'r': static(0), 'o': static(100), 'sk': static(0), 'sa': static(0)})
    return {'ty': 'gr', 'nm': name, 'it': it}

_ind = [0]
def layer(name, groups, ks=None, ip=0, op=600, parent=None):
    _ind[0] += 1
    L = {'ddd': 0, 'ind': _ind[0], 'ty': 4, 'nm': name, 'sr': 1, 'ks': ks or tr(), 'ao': 0,
         'shapes': groups, 'ip': ip, 'op': op, 'st': 0, 'bm': 0}
    if parent: L['parent'] = parent
    return L

def null(name, ks, op):
    _ind[0] += 1
    return {'ddd': 0, 'ind': _ind[0], 'ty': 3, 'nm': name, 'sr': 1, 'ks': ks, 'ao': 0, 'ip': 0, 'op': op, 'st': 0, 'bm': 0}

def solid(color, w, h, op):
    _ind[0] += 1
    return {'ddd': 0, 'ind': _ind[0], 'ty': 1, 'nm': 'background', 'sr': 1, 'ks': tr(), 'ao': 0,
            'sw': w, 'sh': h, 'sc': color, 'ip': 0, 'op': op, 'st': 0, 'bm': 0}

# ---------- marks (raw, un-occluded, painter ordered) ----------
def tool_parts():
    """[(layer_name, [(part, geom, fill)])] bottom -> top, in 80x76 mark units."""
    return [('nature', G.green_layer(G.BOT)), ('people', G.sand_layer(G.MID)), ('climate', G.sky_layer(G.TOP))]

def to_list(parts): return [(pid, g, f) for pid, g, f in parts]

CUBE_DY = 32.0   # raw cube top face sits at y -32..12; fit moves it down by 32
def cube_faces():
    n, parts, _ = G2.block(0, 0, 0, 1, 1, 1, C['sky'], C['orange'], C['viridian'], 'block')
    return {pid: g for pid, g, f in parts}, {pid: f for pid, g, f in parts}
CHECK_PTS = [(27, -5 + CUBE_DY), (37, 3 + CUBE_DY), (55, -14 + CUBE_DY)]
CHECK_W = 7.2

GAPC = 0.07; SC = (1 - GAPC) / 2
COLS = [  # name, x0, y0, h, top, left, right   (painter order back -> front)
    ('project-1', 0, 0, 1.05, C['sky'], C['blue'], SH['blue']),
    ('project-2', SC + GAPC, 0, 0.78, C['sand'], C['orange'], C['brown']),
    ('project-3', 0, SC + GAPC, 0.55, C['lime'], C['viridian'], SH['viridian']),
    ('project-4', SC + GAPC, SC + GAPC, 0.30, C['viridian'], SH['viridian'], '#044C3E'),
]
def col_faces(x0, y0, h):
    n, parts, _ = G2.block(x0, y0, 0, SC, SC, h, '#000', '#000', '#000', 'c')
    return {pid: g for pid, g, f in parts}
# fit transform identical to gen2.fit for the rest pose
from shapely.ops import unary_union
_rest = unary_union([g for c in COLS for g in col_faces(c[1], c[2], c[3]).values()])
_b = _rest.bounds
PF_S = min(80 / (_b[2] - _b[0]), 76 / (_b[3] - _b[1]))
PF_TX = (80 - (_b[2] - _b[0]) * PF_S) / 2 - _b[0] * PF_S
PF_TY = (76 - (_b[3] - _b[1]) * PF_S) / 2 - _b[1] * PF_S

# ---------- per-product mark animation builders ----------
# Each returns list of layers. S = px per mark unit, (ox, oy) = mark top-left in comp px.
# t0 = start frame of intro; hover starts at h0 (None = no hover segment).

def build_tool(S, ox, oy, t0, h0, op, parent=None):
    layers = []
    names = tool_parts()
    drop = [(-34, 0), (-34, 8), (-34, 16)]      # (offset px in units, delay)
    spread = {'nature': 9, 'people': 0, 'climate': -12}
    import tool_orig as O
    names = [(n, None) for n in ('nature', 'people', 'climate')]
    for i, (nm, _) in enumerate(names):
        # original artwork (Abdan's SVG): every path of the layer, top-most first, nonzero fill as in the source
        groups = [group(f'{nm}-{k:02d}', O.lottie_shapes(O.PATHS[k][0], S), O.PATHS[k][1], rule=1)
                  for k in reversed(O.LAYERS[nm]) if O.PATHS[k][0]]
        d = drop[i][1]
        pk = [(t0 + d, [ox, oy + drop[i][0] * S, 0]), (t0 + d + 22, [ox, oy + 2.0 * S, 0], 'inout'), (t0 + d + 32, [ox, oy, 0])]
        ok = [(t0 + d, 0), (t0 + d + 12, 100)]
        if h0 is not None:
            sp = spread[nm] * S
            pk += [(h0, [ox, oy, 0], 'inout'), (h0 + 26, [ox, oy + sp, 0]), (h0 + 52, [ox, oy + sp, 0], 'inout'),
                   (h0 + 78, [ox, oy - 0.08 * sp, 0], 'inout'), (h0 + 90, [ox, oy, 0])]
        layers.append(layer(f'layer-{nm}', groups, tr(p=anim(pk), o=anim(ok, 'lin')), op=op, parent=parent))
    return list(reversed(layers))   # lottie: first layer = top-most

def build_criteria(S, ox, oy, t0, h0, op, parent=None):
    faces, fills = cube_faces()
    L = []
    # faces assemble: top drops in, left from left, right from right
    spec = {'top': ((0, -26), 0), 'left': ((-24, 10), 6), 'right': ((24, 10), 6)}
    hop = lambda base: [(h0, base, 'out'), (h0 + 16, [base[0], base[1] - 15 * S, 0], 'inn'), (h0 + 32, [base[0], base[1] + 1.2 * S, 0], 'out'),
                        (h0 + 40, [base[0], base[1] - 3 * S, 0], 'inout'), (h0 + 50, base)] if h0 is not None else []
    for pid in ('right', 'left', 'top'):
        (dx, dy), d = spec[pid]
        g = faces[pid]
        base = [ox, oy + CUBE_DY * S, 0]
        pk = [(t0 + d, [base[0] + dx * S, base[1] + dy * S, 0]), (t0 + d + 26, base)] + hop(base)
        ok = [(t0 + d, 0), (t0 + d + 10, 100)]
        L.append(layer(f'face-{pid}', [group(pid, geom_shapes(g, S, 0, 0), fills[pid])], tr(p=anim(pk), o=anim(ok, 'lin')), op=op, parent=parent))
    # check: filled shape in the top-face perspective; draw-on via per-frame hold keyframes
    def ease(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)
    segs = [(t0 + 30, t0 + 52, 0, 1)]
    if h0 is not None: segs += [(h0 + 4, h0 + 14, 1, 0), (h0 + 38, h0 + 60, 0, 1)]
    end = (h0 + 90) if h0 is not None else op
    def frac(t):
        v = 0.0
        for (a0, a1, f0, f1) in segs:
            if t >= a0: v = f0 + (f1 - f0) * ease((t - a0) / (a1 - a0))
        return v
    kfs = []; last = None
    for t in range(0, end + 1):
        f = round(frac(t), 3)
        if f == last: continue
        last = f
        g = G2.iso_check(f) if f > 0.001 else G2.Point(40, -10).buffer(0.01, quad_segs=2)
        ring = g.exterior
        pts = [ring.interpolate(k / 96, normalized=True).coords[0] for k in range(96)] + [None]
        shp = ring_shape(pts, S, 0, 0)          # fixed vertex count: lottie players keep the first keyframe's count
        kfs.append({'t': t, 's': [shp], 'h': 1})
    ck = {'a': 1, 'k': kfs} if len(kfs) > 1 else static(kfs[0]['s'][0])
    check = {'ty': 'gr', 'nm': 'check', 'it': [
        {'ty': 'sh', 'nm': 'check-path', 'ks': ck},
        {'ty': 'fl', 'nm': 'fill', 'c': static(rgb(C['white'])), 'o': static(100), 'r': 2},
        {'ty': 'tr', 'p': static([0, 0]), 'a': static([0, 0]), 's': static([100, 100]), 'r': static(0), 'o': static(100), 'sk': static(0), 'sa': static(0)}]}
    base = [ox, oy + CUBE_DY * S, 0]
    L.append(layer('check', [check], tr(p=anim([(t0, base)] + hop(base)) if h0 is not None else static(base)), op=op, parent=parent))
    return list(reversed(L))

def col_path_kf(c, S, keys):
    """animated path keyframes for each face of a column. keys: [(t, height_factor, ease)]"""
    nm, x0, y0, h = c[0], c[1], c[2], c[3]
    out = {}
    for pid in ('top', 'left', 'right'):
        kfs = []
        for k in keys:
            t, f = k[0], k[1]
            e = k[2] if len(k) > 2 else 'out'
            g = col_faces(x0, y0, max(h * f, 0.004))[pid]
            shp = ring_shape(g.exterior.coords, PF_S * S, PF_TX * S, PF_TY * S)
            kfs.append((t, [shp], e))
        if len(kfs) == 1:
            out[pid] = static(kfs[0][1][0])
        else:
            res = []
            for n, (t, s, e) in enumerate(kfs):
                kf = {'t': t, 's': s}
                if n < len(kfs) - 1: i, o = EASE[e]; kf['i'] = i; kf['o'] = o
                res.append(kf)
            out[pid] = {'a': 1, 'k': res}
    return out

def build_portfolio(S, ox, oy, t0, h0, op, parent=None):
    L = []
    grow_order = {'project-3': 0, 'project-4': 6, 'project-2': 12, 'project-1': 18}
    wave_order = {'project-4': 0, 'project-3': 7, 'project-2': 14, 'project-1': 21}
    for c in COLS:
        d = grow_order[c[0]]
        keys = [(t0 + d, 0.0, 'out'), (t0 + d + 24, 1.08, 'inout'), (t0 + d + 34, 1.0, 'out')]
        if h0 is not None:
            w = wave_order[c[0]]
            keys += [(h0 + w, 1.0, 'inout'), (h0 + w + 14, 1.22, 'inout'), (h0 + w + 30, 0.9, 'inout'), (h0 + w + 42, 1.0, 'out')]
        kf = col_path_kf(c, S, keys)
        fills = dict(top=c[4], left=c[5], right=c[6])
        groups = [{'ty': 'gr', 'nm': pid, 'it': [{'ty': 'sh', 'nm': f'{pid}-path', 'ks': kf[pid]},
                   {'ty': 'fl', 'c': static(rgb(fills[pid])), 'o': static(100), 'r': 2},
                   {'ty': 'tr', 'p': static([0, 0]), 'a': static([0, 0]), 's': static([100, 100]), 'r': static(0), 'o': static(100), 'sk': static(0), 'sa': static(0)}]}
                  for pid in ('top', 'right', 'left')]
        ok = [(t0 + d, 0), (t0 + d + 6, 100)]
        L.append(layer(c[0], groups, tr(p=static([ox, oy, 0]), o=anim(ok, 'lin')), op=op, parent=parent))
    return list(reversed(L))

BUILD = {'tool': (build_tool, 'Tool'), 'criteria': (build_criteria, 'Criteria'), 'portfolio': (build_portfolio, 'Portfolio')}

def comp(name, w, h, op, layers, markers=()):
    return {'v': '5.12.2', 'fr': FR, 'ip': 0, 'op': op, 'w': w, 'h': h, 'nm': name, 'ddd': 0, 'assets': [],
            'layers': layers, 'markers': [{'tm': t, 'cm': n, 'dr': d} for n, t, d in markers]}

# ---------- icon lotties ----------
def icon_lottie(key):
    _ind[0] = 0
    fn, _ = BUILD[key]
    S = 4.5; W = H = 480
    ox, oy = (W - 80 * S) / 2, (H - 76 * S) / 2
    layers = fn(S, ox, oy, 0, 60, 150)
    return comp(f'nbs-{key}-icon', W, H, 150, layers, [('intro', 0, 60), ('hover', 60, 90)])

# ---------- wordmark glyphs ----------
def glyphs(text, weight, size, x, baseline):
    f, tt = G.font(weight)
    upem = tt['head'].unitsPerEm
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(f, buf, {'kern': True})
    gs = tt.getGlyphSet(); order = tt.getGlyphOrder(); sc = size / upem
    pen_x = 0; out = []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        rp = RecordingPen()
        gx = x + (pen_x + pos.x_offset) * sc
        gs[order[info.codepoint]].draw(TransformPen(rp, (sc, 0, 0, -sc, gx, baseline)))
        cont = rec_to_contours(rp)
        if cont: out.append((gx, cont))
        pen_x += pos.x_advance
    return out

def rec_to_contours(rp):
    conts = []; cur = None; last = None
    def mid(a, b): return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    def quads(pts):
        nonlocal last
        # pts: off-curve points..., final on-curve point
        while len(pts) >= 2:
            q = pts[0]
            p1 = pts[1] if len(pts) == 2 else mid(q, pts[1])
            c1 = (last[0] + 2 / 3 * (q[0] - last[0]), last[1] + 2 / 3 * (q[1] - last[1]))
            c2 = (p1[0] + 2 / 3 * (q[0] - p1[0]), p1[1] + 2 / 3 * (q[1] - p1[1]))
            cur['segs'].append((c1, c2, p1)); last = p1
            pts = pts[1:]
            if len(pts) == 1: break
    for op, args in rp.value:
        if op == 'moveTo':
            cur = {'start': args[0], 'segs': []}; last = args[0]
        elif op == 'lineTo':
            for p in args: cur['segs'].append((last, p, p)); last = p
        elif op == 'qCurveTo':
            pts = list(args)
            if pts[-1] is None:          # closed contour made only of off-curve points
                offs = pts[:-1]
                start = mid(offs[-1], offs[0])
                cur = {'start': start, 'segs': []}; last = start
                quads(offs + [start])
            else:
                quads(pts)
        elif op == 'curveTo':
            c1, c2, p = args; cur['segs'].append((c1, c2, p)); last = p
        elif op in ('closePath', 'endPath'):
            if cur:
                st = cur['start']
                if abs(last[0] - st[0]) > 1e-6 or abs(last[1] - st[1]) > 1e-6:
                    cur['segs'].append((last, st, st))
                conts.append(cur); cur = None
    shapes = []
    for c in conts:
        segs = c['segs']
        if not segs: continue
        verts = [c['start']] + [sg[2] for sg in segs[:-1]]
        n = len(verts)
        vi = [[0, 0] for _ in range(n)]; vo = [[0, 0] for _ in range(n)]
        for k, (c1, c2, p1) in enumerate(segs):
            a, b = k, (k + 1) % n
            vo[a] = [c1[0] - verts[a][0], c1[1] - verts[a][1]]
            vi[b] = [c2[0] - verts[b][0], c2[1] - verts[b][1]]
        shapes.append(dict(v=verts, i=vi, o=vo))
    return shapes

def glyph_layers(glist, S, ox, oy, t_start, stagger, color, op, rise=14):
    L = []
    for n, (gx, conts) in enumerate(glist):
        paths = []
        for c in conts:
            paths.append({'v': [[round(x * S, 2), round(y * S, 2)] for x, y in c['v']],
                          'i': [[round(x * S, 2), round(y * S, 2)] for x, y in c['i']],
                          'o': [[round(x * S, 2), round(y * S, 2)] for x, y in c['o']], 'c': True})
        t = t_start + n * stagger
        pk = [(t, [ox, oy + rise * S * 0.35, 0]), (t + 24, [ox, oy, 0])]
        ok = [(t, 0), (t + 16, 100)]
        L.append(layer(f'glyph-{n}', [group('glyph', paths, color)], tr(p=anim(pk), o=anim(ok, 'lin')), op=op))
    return L

# ---------- reveal ----------
REVEAL_OP = 270
def reveal_lottie(key, mode):
    _ind[0] = 0
    fn, name = BUILD[key]
    W, H, S = 1920, 1080, 4.0
    ink = C['white'] if mode == 'dark' else C['ink']
    bg = '#044C3E' if mode == 'dark' else '#FFFFFF'
    g1 = glyphs('NbS', 600, G.H_SIZE, G.TEXT_X, G.H_BASE)
    word = f'NbS {name}'
    allg = glyphs(word, 600, G.H_SIZE, G.TEXT_X, G.H_BASE)
    _, tx1 = G.text_path(word, 600, G.H_SIZE, G.TEXT_X, G.H_BASE)
    total_w = tx1 * S
    lx, ly = (W - total_w) / 2, (H - 76 * S) / 2
    # mark starts centred, slides to lockup position
    slide_from = W / 2 - (lx + 40 * S)
    nl = null('mark-slide', tr(p=anim([(0, [slide_from, 0, 0]), (74, [slide_from, 0, 0], 'inout'), (104, [0, 0, 0])])), REVEAL_OP)
    mark = fn(S, lx, ly, 10, None, REVEAL_OP, parent=nl['ind'])
    text = glyph_layers(allg, S, lx, ly, 92, 3, ink, REVEAL_OP)
    layers = [nl] + list(reversed(text)) + mark + [solid(bg, W, H, REVEAL_OP)]
    return comp(f'nbs-{key}-reveal-{mode}', W, H, REVEAL_OP, layers, [('reveal', 0, REVEAL_OP)]), dict(slide=(74, 104), text=92, n_glyphs=len(allg))

if __name__ == '__main__':
    out = os.path.join(HERE, 'out', 'lottie'); os.makedirs(out, exist_ok=True)
    meta = {}
    for k in BUILD:
        json.dump(icon_lottie(k), open(f'{out}/nbs-{k}_icon.json', 'w'), separators=(',', ':'))
        for mode in ('light', 'dark'):
            j, m = reveal_lottie(k, mode)
            json.dump(j, open(f'{out}/nbs-{k}_reveal_{mode}.json', 'w'), separators=(',', ':'))
            meta[k] = m
    json.dump(meta, open(os.path.join(HERE, 'out', 'timing.json'), 'w'), indent=1)
    print(json.dumps(meta))
