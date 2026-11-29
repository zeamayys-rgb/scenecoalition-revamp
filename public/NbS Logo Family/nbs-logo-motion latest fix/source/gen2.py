"""v2: distinct marks per product, shared isometric system.
Tool = loose layers (explore a site), Criteria = solid / stepped block (integrity, progression arcs),
Portfolio = growth from a tile (incubation of high-potential projects)."""
import os, json, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen as G
from gen import C, poly_d, fmt, text_path, write, xheight, mark_tool
from shapely.geometry import Polygon, Point, LineString
from shapely.ops import unary_union
from shapely import affinity

W = G.W
OUT = os.path.join(W, 'out2', 'svg')
SHADE = dict(viridian='#05634F', blue='#12608F')   # derived shade tones (logged in DECISIONS)
A, B, H = 40.0, 22.0, 32.0                         # iso unit: unit cube = 80 wide, 44 top, 32 side (same as Tool layers)

def P(x, y, z, ox=40.0, oy=0.0):
    return (ox + (x - y) * A, oy + (x + y) * B - z * H)

def block(x0, y0, z0, dx, dy, dz, top, left, right, name):
    t = Polygon([P(x0, y0, z0 + dz), P(x0 + dx, y0, z0 + dz), P(x0 + dx, y0 + dy, z0 + dz), P(x0, y0 + dy, z0 + dz)])
    l = Polygon([P(x0, y0 + dy, z0), P(x0 + dx, y0 + dy, z0), P(x0 + dx, y0 + dy, z0 + dz), P(x0, y0 + dy, z0 + dz)])
    r = Polygon([P(x0 + dx, y0, z0), P(x0 + dx, y0 + dy, z0), P(x0 + dx, y0 + dy, z0 + dz), P(x0 + dx, y0, z0 + dz)])
    parts = [('top', t, top)]
    if dz > 0: parts += [('left', l, left), ('right', r, right)]
    return (name, parts, (x0 + y0, z0))

def compose(blocks, extras=(), rad=1.2):
    """painter's order + geometric occlusion -> no overlapping shapes. extras drawn last (on top)."""
    blocks = sorted(blocks, key=lambda b: b[2])
    seq = [(n, ps) for n, ps, _ in blocks] + list(extras)
    sil = unary_union([g for _, ps in seq for _, g, _ in ps])
    round_sil = sil.buffer(-rad, join_style=1).buffer(rad, join_style=1, quad_segs=6) if rad else sil
    out = []
    for i, (n, ps) in enumerate(seq):
        above = unary_union([g for _, ps2 in seq[i + 1:] for _, g, _ in ps2]) if i + 1 < len(seq) else None
        clean = []
        for pid, g, f in ps:
            g2 = g.intersection(round_sil)
            if above is not None: g2 = g2.difference(above)
            g2 = g2.buffer(0)
            if not g2.is_empty and g2.area > 0.05: clean.append((pid, g2, f))
        out.append((n, clean))
    return fit(out)

def fit(levels, box_w=80.0, box_h=76.0):
    """scale/centre any mark into the shared 80 x 76 footprint (same as NbS Tool)."""
    allg = unary_union([g for _, ps in levels for _, g, _ in ps])
    x0, y0, x1, y1 = allg.bounds
    s = min(box_w / (x1 - x0), box_h / (y1 - y0))
    nw, nh = (x1 - x0) * s, (y1 - y0) * s
    tx, ty = (box_w - nw) / 2, (box_h - nh) / 2
    def tf(g): return affinity.translate(affinity.scale(g, s, s, origin=(x0, y0)), tx - x0, ty - y0)
    return [(n, [(pid, tf(g), f) for pid, g, f in ps]) for n, ps in levels]

def tick(pts, w):
    return LineString(pts).buffer(w, cap_style=1, join_style=1, quad_segs=8)

# ---------------- Criteria ----------------
def criteria_cube():
    """Integrity block: Tool's three loose layers fused into one solid. Top = Climate, left = People, right = Nature."""
    b = block(0, 0, 0, 1, 1, 1, C['sky'], C['orange'], C['viridian'], 'block')
    chk = iso_check(1.0)
    return compose([b], extras=[('check', [('check', chk, C['white'])])])

# check mark drawn IN the top-face plane (u, v), then projected with the same isometric matrix as the box,
# so its strokes run parallel to the box edges and foreshorten like the face itself.
CHECK_UV = [(0.27, 0.72), (0.57, 0.72), (0.57, 0.16)]
CHECK_HW = 0.085          # half stroke width in face units
def uv_to_screen(g, z=1.0):
    return affinity.affine_transform(g, [A, -A, B, B, 40.0, -z * H])

def iso_check(f=1.0):
    """f = drawn fraction 0..1 (for draw-on animation). Returns screen-space polygon (raw, pre-fit coords)."""
    pts = CHECK_UV
    segs = [LineString(pts[i:i + 2]).length for i in range(len(pts) - 1)]
    total = sum(segs); target = max(f, 1e-4) * total
    out = [pts[0]]; acc = 0
    for i, L in enumerate(segs):
        if acc + L >= target:
            r = (target - acc) / L
            out.append((pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r))
            break
        out.append(pts[i + 1]); acc += L
    if len(out) == 1: out.append(out[0])
    line = LineString(out) if out[0] != out[-1] or len(out) > 2 else Point(out[0])
    g = line.buffer(CHECK_HW, cap_style=1, join_style=1, quad_segs=10)
    return uv_to_screen(g)

def criteria_steps():
    """Progression: three steps from minimum to enhanced practice (the paper's 'progression arcs')."""
    bl = [
        block(0, 2/3, 0, 1, 1/3, 0.38, C['lime'], C['viridian'], SHADE['viridian'], 'step-1-minimum'),
        block(0, 1/3, 0, 1, 1/3, 0.70, C['sand'], C['orange'], C['brown'], 'step-2-improving'),
        block(0, 0, 0, 1, 1/3, 1.02, C['sky'], C['blue'], SHADE['blue'], 'step-3-enhanced'),
    ]
    return compose(bl)

def criteria_checklist():
    """A standard laid flat: a slab with three criteria rows, one per benefit, each ticked."""
    slab = block(0, 0, 0, 1, 1, 0.22, C['viridian'], SHADE['viridian'], '#044C3E', 'slab')
    zt = 0.22
    rows = []
    for i, (col, v) in enumerate([(C['sky'], 0.24), (C['sand'], 0.5), (C['lime'], 0.76)]):
        # row runs along x (towards the right vertex) at depth y = v
        dot = Point(P(0.2, v, zt)).buffer(5.2, quad_segs=10)
        dot = affinity.scale(dot, 1, 0.62)
        line = LineString([P(0.34, v, zt), P(0.82, v, zt)]).buffer(2.6, cap_style=1)
        rows.append((f'row-{i+1}', [('bullet', dot, col), ('line', line, C['white'])]))
    return compose([slab], extras=rows)

# ---------------- Portfolio ----------------
def leafshape(base, tip, width, bend=1):
    """pointed leaf between base and tip, bulging to one side."""
    (x0, y0), (x1, y1) = base, tip
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    nx, ny = -(y1 - y0), (x1 - x0); L = (nx * nx + ny * ny) ** .5; nx, ny = nx / L, ny / L
    pts = []
    import math
    for k in range(0, 21):
        t = k / 20
        x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
        o = math.sin(math.pi * t) * width * bend
        pts.append((x + nx * o, y + ny * o))
    for k in range(20, -1, -1):
        t = k / 20
        x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
        o = math.sin(math.pi * t) * width * 0.25 * -bend
        pts.append((x + nx * o, y + ny * o))
    return Polygon(pts).buffer(0)

def portfolio_sprout():
    """Incubation: a project tile with a seedling growing out of it."""
    tile = block(0, 0, 0, 1, 1, 0.2, C['lime'], C['viridian'], SHADE['viridian'], 'tile')
    cx, cy = P(0.5, 0.5, 0.2)
    stem = LineString([(cx, cy), (cx, cy - 24), (cx + 2, cy - 36)]).buffer(2.3, cap_style=1, join_style=1)
    lf = leafshape((cx, cy - 22), (cx - 26, cy - 40), 9, bend=1)
    rf = leafshape((cx + 1, cy - 30), (cx + 30, cy - 56), 11, bend=-1)
    seed = affinity.scale(Point(cx, cy).buffer(9, quad_segs=10), 1, 0.55)
    return compose([tile], extras=[('soil', [('soil', seed, C['brown'])]),
                                    ('sprout', [('stem', stem, C['viridian']), ('leaf-left', lf, C['viridian']), ('leaf-right', rf, C['sky'])])])

def portfolio_columns():
    """A portfolio of projects at different stages: four columns rising from one base, tallest = most mature."""
    g = 0.07; s = (1 - g) / 2
    bl = [
        block(0, 0, 0, s, s, 1.05, C['sky'], C['blue'], SHADE['blue'], 'project-1'),
        block(s + g, 0, 0, s, s, 0.78, C['sand'], C['orange'], C['brown'], 'project-2'),
        block(0, s + g, 0, s, s, 0.55, C['lime'], C['viridian'], SHADE['viridian'], 'project-3'),
        block(s + g, s + g, 0, s, s, 0.3, C['viridian'], SHADE['viridian'], '#044C3E', 'project-4'),
    ]
    return compose(bl)

def mini_sprout(cx, cy, k, name):
    stem = LineString([(cx, cy), (cx, cy - 20 * k)]).buffer(1.9 * k ** .5, cap_style=1)
    lf = leafshape((cx, cy - 16 * k), (cx - 15 * k, cy - 27 * k), 5.5 * k, bend=1)
    rf = leafshape((cx, cy - 19 * k), (cx + 17 * k, cy - 33 * k), 6.5 * k, bend=-1)
    seed = affinity.scale(Point(cx, cy).buffer(5 * k ** .5, quad_segs=10), 1, 0.55)
    return (name, [('soil', seed, C['brown']), ('stem', stem, C['viridian']), ('leaf-left', lf, C['viridian']), ('leaf-right', rf, C['sky'])])

def portfolio_nursery():
    """Nursery tray: several projects incubated side by side, at different stages of growth."""
    tray = block(0, 0, 0, 1, 1, 0.2, C['lime'], C['viridian'], SHADE['viridian'], 'tray')
    sprouts = []
    for i, (u, v, k) in enumerate([(0.22, 0.78, 0.62), (0.5, 0.5, 0.86), (0.78, 0.22, 1.12)]):
        x, y = P(u, v, 0.2)
        sprouts.append(mini_sprout(x, y, k, f'project-{i+1}'))
    return compose([tray], extras=sprouts)

def portfolio_nest():
    """Incubator: a tray holding three seeds (projects), one per benefit colour."""
    import math
    tray = block(0, 0, 0, 1, 1, 0.24, C['viridian'], SHADE['viridian'], '#044C3E', 'tray')
    zt = 0.24; m = 0.16
    hole = Polygon([P(m, m, zt), P(1 - m, m, zt), P(1 - m, 1 - m, zt), P(m, 1 - m, zt)])
    # inner back walls (visible) and floor
    d = 0.16
    floor = Polygon([P(m, m, zt - d), P(1 - m, m, zt - d), P(1 - m, 1 - m, zt - d), P(m, 1 - m, zt - d)])
    wall_l = Polygon([P(m, m, zt), P(m, 1 - m, zt), P(m, 1 - m, zt - d), P(m, m, zt - d)])
    wall_r = Polygon([P(m, m, zt), P(1 - m, m, zt), P(1 - m, m, zt - d), P(m, m, zt - d)])
    inner = [('floor', floor.intersection(hole), '#044C3E'), ('wall-left', wall_l.intersection(hole), C['lime']),
             ('wall-right', wall_r.intersection(hole), C['lime'])]
    seeds = []
    for i, (u, v, col) in enumerate([(0.36, 0.36, C['sky']), (0.66, 0.42, C['orange']), (0.42, 0.68, C['sand'])]):
        x, y = P(u, v, zt - d)
        e = affinity.scale(Point(x, y - 9).buffer(9.5, quad_segs=12), 0.92, 1.12)
        seeds.append((f'seed-{i+1}', [('seed', e, col)]))
    # painter order for seeds: back to front
    seeds.sort(key=lambda s: s[1][0][1].centroid.y)
    tray_name, tray_parts, k = tray
    tray_parts = [(p, g.difference(hole) if p == 'top' else g, f) for p, g, f in tray_parts]
    return compose([(tray_name, tray_parts, k)], extras=[('hollow', inner)] + seeds)

# ---------------- mono ----------------
MONO_GAP = 1.6
def mono_shapes(levels):
    faces = [(n, pid, g, f) for n, ps in levels for pid, g, f in ps]
    out = []
    for i, (n, pid, g, f) in enumerate(faces):
        if f == C['white']: continue
        # leave a thin gap against everything drawn later, so face edges read in one colour
        later = unary_union([g2 for _, _, g2, _ in faces[i + 1:]]) if i + 1 < len(faces) else None
        g2 = g.difference(later.buffer(MONO_GAP / 2)) if later is not None else g
        out.append((f'{n}-{pid}', g2))
    whites = unary_union([g for _, _, g, f in faces if f == C['white']])
    if not whites.is_empty: out = [(n, g.difference(whites.buffer(MONO_GAP / 2))) for n, g in out]
    # face edges: separate top/left/right of the same block too
    return out

def mark_group(levels, mono_ink=None, tool_mono=False):
    s = ['<g id="mark">']
    if mono_ink is None:
        for n, ps in levels:
            s.append(f'<g id="{n}">')
            for pid, g, f in ps:
                d = poly_d(g)
                if d: s.append(f'<path id="{n}-{pid}" fill="{f}" d="{d}"/>')
            s.append('</g>')
    elif tool_mono:
        for lid, g in G.mono([(n[6:] if n.startswith('layer-') else n, ps) for n, ps in levels], ''):
            d = poly_d(g)
            if d: s.append(f'<path id="layer-{lid}" fill="{mono_ink}" fill-rule="evenodd" d="{d}"/>')
    else:
        for n, g in mono_shapes(levels):
            d = poly_d(g)
            if d: s.append(f'<path id="{n}" fill="{mono_ink}" fill-rule="evenodd" d="{d}"/>')
    s.append('</g>')
    return '\n'.join(s)

INK = {'dark': C['ink'], 'light': C['white']}

def build(product, name, levels, d, tool_mono=False):
    folder = f'{OUT}/{product}/{d}'
    files = {}
    allg = unary_union([g for _, ps in levels for _, g, _ in ps]); mb = allg.bounds
    word = f'NbS {name}'
    tp, tx1 = text_path(word, 600, G.H_SIZE, G.TEXT_X, G.H_BASE)
    p1, a1 = text_path('NbS', 700, G.S1_SIZE, G.TEXT_X, G.S1_BASE)
    p2, a2 = text_path(name, 400, G.S2_SIZE, G.TEXT_X, G.S2_BASE)
    vbh = (min(0, mb[0]), min(0, mb[1]), tx1 + 0.5, max(76, mb[3]))
    vbs = (min(0, mb[0]), min(0, mb[1]), max(a1, a2) + 0.5, max(76, mb[3]))
    col = mark_group(levels)
    for mode in ('dark', 'light'):
        files[f'horizontal_{mode}'] = write(f'{folder}/{product}_{d}_horizontal_{mode}.svg', f'{word} logo (horizontal, {mode} ink)',
            col + f'\n<g id="wordmark"><path id="wordmark-text" fill="{INK[mode]}" d="{tp}"/></g>', vbh)
        files[f'stacked_{mode}'] = write(f'{folder}/{product}_{d}_stacked_{mode}.svg', f'{word} logo (stacked, {mode} ink)',
            col + f'\n<g id="wordmark"><path id="wordmark-nbs" fill="{INK[mode]}" d="{p1}"/><path id="wordmark-product" fill="{INK[mode]}" d="{p2}"/></g>', vbs)
        files[f'icon_{mode}'] = write(f'{folder}/{product}_{d}_icon_{mode}.svg', f'{word} icon', col, mb)
    for inkn, ink in (('black', C['black']), ('white', C['white'])):
        mg = mark_group(levels, ink, tool_mono)
        files[f'mono_horizontal_{inkn}'] = write(f'{folder}/{product}_{d}_mono-horizontal_{inkn}.svg', f'{word} logo (one-colour {inkn})',
            mg + f'\n<g id="wordmark"><path id="wordmark-text" fill="{ink}" d="{tp}"/></g>', vbh)
        files[f'mono_icon_{inkn}'] = write(f'{folder}/{product}_{d}_mono-icon_{inkn}.svg', f'{word} icon (one-colour {inkn})', mg, mb)
    return {k: os.path.relpath(v, os.path.join(W, 'out2')) for k, v in files.items()}

if __name__ == '__main__':
    tool = [(f'layer-{n}', ps) for n, ps in mark_tool()]
    sets = [
        ('nbs-tool', 'Tool', 'master', tool, True),
        ('nbs-criteria', 'Criteria', 'c1-integrity-block', criteria_cube(), False),
        ('nbs-criteria', 'Criteria', 'c2-progression-steps', criteria_steps(), False),
        ('nbs-criteria', 'Criteria', 'c3-standard-slab', criteria_checklist(), False),
        ('nbs-portfolio', 'Portfolio', 'p1-incubated-sprout', portfolio_sprout(), False),
        ('nbs-portfolio', 'Portfolio', 'p2-pipeline-columns', portfolio_columns(), False),
        ('nbs-portfolio', 'Portfolio', 'p3-nursery-tray', portfolio_nursery(), False),
    ]
    man = {f'{p}/{d}': build(p, n, lv, d, tm) for p, n, d, lv, tm in sets}
    json.dump(dict(files=man, info=dict(xheight=xheight())), open(os.path.join(W, 'out2', 'manifest.json'), 'w'), indent=1)
    print('ok', len(man))
