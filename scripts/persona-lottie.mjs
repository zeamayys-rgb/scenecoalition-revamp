// Builds the three audience-fork illustrations (AudienceFork → PersonaArt) as Lottie files.
//   node scripts/persona-lottie.mjs
// Writes public/lottie/<scene>.json (the animation) and public/lottie/<scene>.svg (its rest frame,
// the poster shown without scripting, under reduced motion and while the player loads).
//
// Timeline, 60fps: frames 0–INTRO build the scene once as the card scrolls in;
// INTRO–END is a 4s loop played while the card is hovered or focused. Both end on the rest pose,
// so the player can stop at the end of any cycle without a jump.
// Geometry is the 2:1 isometric "land tile" language: a top face of half-width w has half-height w/2.
// ponytail: hand-rolled Lottie writer for the five primitives these scenes use (path, ellipse, rect,
// trim, dash); reach for an After Effects/Bodymovin export if the scenes outgrow it.

import { mkdirSync, writeFileSync } from 'node:fs';

const FPS = 60, INTRO = 72, END = 312, W = 400, H = 300;

const K = {
  grass: '#a9e2c6', grassSoft: '#c6ecd9', air: '#c3e8e6', water: '#e6f8fb', waterDeep: '#b9e3ea',
  turf: '#2f9477', turfDark: '#1f7d65', soil: '#066653', soilDark: '#044c3e', ink: '#041a14',
  leafLight: '#0a8f74', spring: '#5fe6a0', wall: '#ffffff', wallShade: '#d7e9e1',
};

// ── Animated values ────────────────────────────────────────────────────────────
// A value is a number, a [x, y] pair, or keyframes: kf([frame, value, ease?], ...).
// The ease belongs to the segment that starts at that keyframe.
const EASE = {
  out: [0.16, 1, 0.3, 1], inOut: [0.65, 0, 0.35, 1], in: [0.5, 0, 0.75, 0],
  back: [0.34, 1.56, 0.64, 1], soft: [0.3, 1.3, 0.6, 1], lin: [0, 0, 1, 1],
};
const kf = (...keys) => ({ kf: keys });
const isAnim = v => !!v?.kf;
const arr = v => (Array.isArray(v) ? v : [v]);

function lv(v) {
  if (!isAnim(v)) return { a: 0, k: v };
  return {
    a: 1,
    k: v.kf.map(([t, val, ease = 'out'], i) => {
      const key = { t, s: arr(val) };
      if (i === v.kf.length - 1) return key;
      if (ease === 'hold') return { ...key, h: 1 };
      const [x1, y1, x2, y2] = EASE[ease];
      return { ...key, o: { x: [x1], y: [y1] }, i: { x: [x2], y: [y2] } };
    }),
  };
}
// The poster is the rest pose: the value at the end of the intro.
const rest = v => (isAnim(v) ? v.kf.filter(([t]) => t <= INTRO).at(-1)[1] : v);

// ── Shapes ─────────────────────────────────────────────────────────────────────
// One subpath per P; tangents are stored relative to their vertex, as Lottie wants them.
class P {
  v = []; i = []; o = []; c = false; d = '';
  M(x, y) { this.v.push([x, y]); this.i.push([0, 0]); this.o.push([0, 0]); this.d += `M${x} ${y}`; return this; }
  L(x, y) { this.v.push([x, y]); this.i.push([0, 0]); this.o.push([0, 0]); this.d += `L${x} ${y}`; return this; }
  C(x1, y1, x2, y2, x, y) {
    const [px, py] = this.v.at(-1);
    this.o[this.o.length - 1] = [x1 - px, y1 - py];
    this.v.push([x, y]); this.i.push([x2 - x, y2 - y]); this.o.push([0, 0]);
    this.d += `C${x1} ${y1} ${x2} ${y2} ${x} ${y}`;
    return this;
  }
  Z() {
    const [a, b] = [this.v[0], this.v.at(-1)];
    if (this.v.length > 1 && a[0] === b[0] && a[1] === b[1]) { this.v.pop(); this.o.pop(); this.i[0] = this.i.pop(); }
    this.c = true; this.d += 'Z';
    return this;
  }
}
const poly = (points, close = true) => {
  const p = new P().M(...points[0]);
  points.slice(1).forEach(q => p.L(...q));
  return close ? p.Z() : p;
};

// Leaves. `fill`/`stroke` are hex; `op` is the element's own opacity (0–1).
const path = (p, s) => ({ kind: 'path', paths: arr(p), ...s });
const ellipse = (cx, cy, rx, ry, s) => ({ kind: 'el', cx, cy, rx, ry, ...s });
const circle = (cx, cy, r, s) => ellipse(cx, cy, r, r, s);
const rect = (x, y, w, h, r, s) => ({ kind: 'rc', x, y, w, h, r, ...s });
// A group. Transform order matches Lottie: translate(p) rotate(r) scale(s%) translate(-a).
const g = (children, tr = {}) => ({ kind: 'g', children: children.flat().filter(Boolean), tr });

// ── Lottie writer ──────────────────────────────────────────────────────────────
const rgb = hex => [1, 3, 5].map(i => +(parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4)).concat(1);

function ltr({ p = [0, 0], a = [0, 0], s = [100, 100], r = 0, o = 100 } = {}) {
  return { ty: 'tr', p: lv(p), a: lv(a), s: lv(s), r: lv(r), o: lv(o), sk: lv(0), sa: lv(0) };
}

function lshape(n) {
  if (n.kind === 'g') return { ty: 'gr', it: [...[...n.children].reverse().map(lshape), ltr(n.tr)] };
  const geom = n.kind === 'path'
    ? n.paths.map(p => ({ ty: 'sh', ks: lv({ i: p.i, o: p.o, v: p.v, c: p.c }) }))
    : n.kind === 'el'
      ? [{ ty: 'el', d: 1, p: lv([n.cx, n.cy]), s: lv(n.size ?? [n.rx * 2, n.ry * 2]) }]
      : [{ ty: 'rc', d: 1, p: lv([n.x + n.w / 2, n.y + n.h / 2]), s: lv([n.w, n.h]), r: lv(n.r) }];
  const it = [...geom];
  if (n.trim) it.push({ ty: 'tm', s: lv(0), e: lv(n.trim), o: lv(0), m: 1 });
  if (n.stroke) it.push({
    ty: 'st', c: lv(rgb(n.stroke)), o: lv((n.strokeOp ?? 1) * 100), w: lv(n.sw ?? 1),
    lc: n.cap === 'round' ? 2 : 1, lj: n.join === 'round' ? 2 : 1, ml: 4,
    ...(n.dash && { d: [{ n: 'd', nm: 'dash', v: lv(n.dash[0]) }, { n: 'g', nm: 'gap', v: lv(n.dash[1]) }, { n: 'o', nm: 'offset', v: lv(n.dashOffset ?? 0) }] }),
  });
  if (n.fill) it.push({ ty: 'fl', c: lv(rgb(n.fill)), o: lv((n.fillOp ?? 1) * 100), r: 1 });
  return { ty: 'gr', it: [...it, ltr({ o: (n.op ?? 1) * 100 })] };
}

function lottie(name, scene) {
  return {
    v: '5.7.4', fr: FPS, ip: 0, op: END, w: W, h: H, nm: name, ddd: 0, assets: [],
    markers: [{ tm: 0, cm: 'intro', dr: INTRO }, { tm: INTRO, cm: 'loop', dr: END - INTRO }],
    layers: [{
      ddd: 0, ind: 1, ty: 4, nm: name, sr: 1, ao: 0, ip: 0, op: END, st: 0, bm: 0,
      ks: { o: lv(100), r: lv(0), p: lv([0, 0, 0]), a: lv([0, 0, 0]), s: lv([100, 100, 100]) },
      shapes: [lshape(scene)],
    }],
  };
}

// ── Poster (rest frame) writer ─────────────────────────────────────────────────
const num = x => +x.toFixed(2);
function svgNode(n) {
  if (n.kind === 'g') {
    const p = rest(n.tr.p ?? [0, 0]), a = rest(n.tr.a ?? [0, 0]), s = rest(n.tr.s ?? [100, 100]), r = rest(n.tr.r ?? 0), o = rest(n.tr.o ?? 100);
    if (o <= 0) return '';
    const t = [];
    if (p[0] || p[1]) t.push(`translate(${num(p[0])} ${num(p[1])})`);
    if (r) t.push(`rotate(${num(r)})`);
    if (s[0] !== 100 || s[1] !== 100) t.push(`scale(${num(s[0] / 100)} ${num(s[1] / 100)})`);
    if (a[0] || a[1]) t.push(`translate(${num(-a[0])} ${num(-a[1])})`);
    const attrs = (t.length ? ` transform="${t.join(' ')}"` : '') + (o < 100 ? ` opacity="${o / 100}"` : '');
    const inner = n.children.map(svgNode).join('');
    return attrs ? `<g${attrs}>${inner}</g>` : inner;
  }
  if (n.trim !== undefined && rest(n.trim) <= 0) return '';
  const paint = [
    `fill="${n.fill ?? 'none'}"`,
    n.fillOp !== undefined && `fill-opacity="${n.fillOp}"`,
    n.stroke && `stroke="${n.stroke}" stroke-width="${n.sw ?? 1}"`,
    n.strokeOp !== undefined && `stroke-opacity="${n.strokeOp}"`,
    n.cap === 'round' && 'stroke-linecap="round"',
    n.join === 'round' && 'stroke-linejoin="round"',
    n.dash && `stroke-dasharray="${n.dash.join(' ')}"`,
    n.op !== undefined && `opacity="${n.op}"`,
  ].filter(Boolean).join(' ');
  if (n.kind === 'path') return `<path d="${n.paths.map(p => p.d).join('')}" ${paint}/>`;
  if (n.kind === 'el') return `<ellipse cx="${num(n.cx)}" cy="${num(n.cy)}" rx="${num(n.rx)}" ry="${num(n.ry)}" ${paint}/>`;
  return `<rect x="${num(n.x)}" y="${num(n.y)}" width="${n.w}" height="${n.h}" rx="${n.r}" ${paint}/>`;
}
const poster = scene => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${svgNode(scene)}</svg>\n`;

// ── Motion vocabulary ──────────────────────────────────────────────────────────
// Pop from a base point, with a little overshoot.
const pop = (at, start, dur = 16) => ({ a: at, p: at, s: kf([start, [0, 0], 'back'], [start + dur, [100, 100]]) });
// Drop in from above and settle.
const drop = (start, dur = 20, from = -26) => ({
  p: kf([start, [0, from], 'soft'], [start + dur, [0, 0]]),
  o: kf([start, 0, 'out'], [start + 6, 100]),
});
// A seamless loop through `values`, evenly spaced from `from` to `to`, back at the first value.
const cycle = (values, from = INTRO, to = END, ease = 'inOut') => {
  const step = (to - from) / values.length;
  return kf(...values.map((v, i) => [from + i * step, v, ease]), [to, values[0]]);
};
// Hold still, then move through `values` between frames a and b, then hold again.
const beat = (a, b, values, ease = 'inOut') => {
  const step = (b - a) / (values.length - 1);
  return kf([INTRO, values[0], 'hold'], ...values.map((v, i) => [a + i * step, v, ease]), [END, values[0]]);
};

// ── Parts ──────────────────────────────────────────────────────────────────────
// Point on a tile's top face; u and v run -1..1 along the two ground axes.
const on = (t, u, v) => [t.x + ((u - v) * t.w) / 2, t.y + ((u + v) * t.w) / 4];

function Block({ x, y, w, h, top = K.grass }) {
  const d = w / 2, turf = h >= 16 ? 6 : 0;
  const side = (sx, hh, fill) => path(poly([[x + sx * w, y], [x, y + d], [x, y + d + hh], [x + sx * w, y + hh]]), { fill });
  return [
    side(-1, h, K.soil), side(1, h, K.soilDark),
    turf && side(-1, turf, K.turf), turf && side(1, turf, K.turfDark),
    path(poly([[x, y - d], [x + w, y], [x, y + d], [x - w, y]]), { fill: top }),
  ];
}

// `grow` is the intro start frame; `sway` the loop's peak lean in degrees (sign sets the direction).
function Tree([x, y], { s = 1, grow, sway = 2 }) {
  return g([
    ellipse(x + 2 * s, y, 10 * s, 4.5 * s, { fill: K.ink, op: 0.14 }),
    g([
      path(new P().M(x, y).L(x, y - 14 * s), { stroke: K.soilDark, sw: 2.6 * s, cap: 'round' }),
      circle(x, y - 23 * s, 11.5 * s, { fill: K.soil }),
      circle(x - 3.5 * s, y - 26.5 * s, 5.5 * s, { fill: K.leafLight }),
    ], { a: [x, y], p: [x, y], r: cycle([0, sway, 0, -sway * 0.6]) }),
  ], pop([x, y], grow, 18));
}

function House([x, y], { s = 1, at }) {
  const a = 11 * s, wall = 10 * s, top = y - wall;
  return g([
    ellipse(x + 3 * s, y + 2 * s, 15 * s, 6 * s, { fill: K.ink, op: 0.12 }),
    g([
      path(poly([[x - a, y], [x, y + a / 2], [x, top + a / 2], [x - a, top]]), { fill: K.wall }),
      path(poly([[x + a, y], [x, y + a / 2], [x, top + a / 2], [x + a, top]]), { fill: K.wallShade }),
      path(poly([[x - a - 2, top], [x, top + a / 2 + 1], [x, top - a]]), { fill: K.soilDark }),
      path(poly([[x + a + 2, top], [x, top + a / 2 + 1], [x, top - a]]), { fill: K.ink }),
    ], drop(at)),
  ], { o: kf([at, 0, 'out'], [at + 8, 100]) });
}

// `hop` is the loop frame where the person does a small hop.
function Person([x, y], { at, hop }) {
  return g([
    ellipse(x + 1, y, 5, 2.2, { fill: K.ink, op: 0.14 }),
    g([
      rect(x - 3, y - 11, 6, 11, 3, { fill: K.soil }),
      circle(x, y - 14.5, 3.2, { fill: K.ink }),
    ], { p: beat(hop, hop + 24, [[0, 0], [0, -5], [0, 0]]) }),
  ], pop([x, y], at, 12));
}

// ── Scene 1: a place, mapped ───────────────────────────────────────────────────
// The tile settles, the forest and village grow, the river runs, then the project boundary is
// drawn corner by corner and the pin drops. Loop: trees lean, the river flows, the boundary's
// dashes march and the pin bobs, rippling where it lands.
function place() {
  const t = { x: 200, y: 156, w: 150 };
  const area = [on(t, -.9, -.86), on(t, -.04, -.86), on(t, -.12, .1), on(t, -.3, .72), on(t, -.9, .72)];
  const bank = (u, v) => on(t, u, v);
  const riverTop = [bank(.1, -1), bank(.22, -.4), bank(.06, .25), bank(.16, 1), bank(.42, 1), bank(.32, .25), bank(.48, -.4), bank(.36, -1)];
  const current = [bank(.23, -1), bank(.35, -.4), bank(.19, .25), bank(.29, 1)];
  const [mouthL, mouthR] = [on(t, .16, 1), on(t, .42, 1)];

  // The boundary is drawn at a constant speed, so each corner lands when the line reaches it.
  const DRAW = [30, 64];
  const lengths = area.map((p, i) => Math.hypot(...[0, 1].map(k => area[(i + 1) % area.length][k] - p[k])));
  const total = lengths.reduce((a, b) => a + b);
  const reach = area.map((_, i) => DRAW[0] + (DRAW[1] - DRAW[0]) * (lengths.slice(0, i).reduce((a, b) => a + b, 0) / total));

  const pinAt = [168, 84];
  const pin = new P().M(0, 0).C(-9, -13, -13, -19, -13, -27)
    .C(-13, -34.18, -7.18, -40, 0, -40).C(7.18, -40, 13, -34.18, 13, -27)
    .C(13, -19, 9, -13, 0, 0).Z();
  // Two bobs per loop; the ring spreads each time the pin touches down.
  const bob = [[INTRO, [0, 0]], [INTRO + 30, [0, -7]], [INTRO + 60, [0, 0]], [INTRO + 150, [0, -7]], [INTRO + 180, [0, 0]]];
  // `size` animates the ellipse itself, so the ring's stroke stays thin as it spreads.
  const ripple = start => g([ellipse(...pinAt, 4, 2, {
    stroke: K.ink, sw: 1.4, strokeOp: 0.5,
    size: kf([INTRO, [8, 4], 'hold'], [start, [8, 4], 'out'], [start + 50, [56, 28], 'hold'], [END, [8, 4]]),
  })], { o: kf([INTRO, 0, 'hold'], [start, 100, 'out'], [start + 50, 0, 'hold'], [END, 0]) });

  return g([
    g([
      Block({ ...t, h: 28 }),
      path(poly([mouthL, mouthR, [mouthR[0], mouthR[1] + 28], [mouthL[0], mouthL[1] + 28]]), { fill: K.waterDeep }),
    ], { p: kf([0, [0, 18], 'out'], [22, [0, 0]]), o: kf([0, 0, 'out'], [14, 100]) }),
    g([
      path(poly(riverTop), { fill: K.water }),
      path(poly(current, false), {
        stroke: '#ffffff', sw: 1.8, cap: 'round', join: 'round', dash: [6, 10],
        dashOffset: kf([INTRO, 0, 'lin'], [END, -64]),
      }),
    ], { o: kf([8, 0, 'out'], [26, 100]) }),
    g([path(poly(area), { fill: K.spring, fillOp: 0.38 })], { o: kf([58, 0, 'out'], [70, 100]) }),
    path(poly(area), {
      stroke: K.ink, sw: 1.6, join: 'round', dash: [5, 4],
      trim: kf([DRAW[0], 0, 'lin'], [DRAW[1], 100]),
      dashOffset: kf([INTRO, 0, 'lin'], [END, -36]),
    }),
    area.map((p, i) => g([circle(...p, 3.2, { fill: '#ffffff', stroke: K.ink, sw: 1.6 })], pop(p, Math.round(reach[i]) - 2, 12))),
    Tree(on(t, -.6, -.62), { grow: 10, sway: 2.5 }),
    Tree(on(t, -.26, -.6), { s: .85, grow: 13, sway: -2 }),
    Tree(on(t, .74, -.6), { s: .8, grow: 16, sway: 2 }),
    Tree(on(t, -.76, -.2), { s: .9, grow: 14, sway: -2.5 }),
    Tree(on(t, -.4, -.18), { s: 1.1, grow: 18, sway: 1.8 }),
    Tree(on(t, -.7, .32), { grow: 20, sway: -2 }),
    Tree(on(t, -.44, .42), { s: .85, grow: 23, sway: 2.4 }),
    House(on(t, .74, .06), { s: 1.3, at: 16 }),
    House(on(t, .64, .64), { s: 1.15, at: 22 }),
    Person(on(t, .9, .46), { at: 30, hop: INTRO + 96 }),
    Person(on(t, .52, .9), { at: 34, hop: INTRO + 200 }),
    ripple(INTRO + 60), ripple(INTRO + 180),
    g([g([
      path(pin, { fill: K.spring, stroke: K.ink, sw: 2, join: 'round' }),
      circle(0, -27, 4.6, { fill: '#ffffff', stroke: K.ink, sw: 2 }),
    ], { p: kf(...bob.map(([f, v]) => [f, v, 'inOut']), [END, [0, 0]]) })], {
      p: kf([54, [pinAt[0], pinAt[1] - 40], 'soft'], [70, pinAt]),
      s: kf([54, [60, 60], 'back'], [70, [100, 100]]),
      o: kf([54, 0, 'out'], [60, 100]),
    }),
  ]);
}

// ── Scene 2: a pipeline of projects, seeded by finance ─────────────────────────
// Three project stages rise in turn, the coin lands over the seedling and the trend is drawn.
// Loop: the coin turns, the funding line flows down into the seedling, the trend's dashes run
// toward its head and the head nudges forward.
function pipeline() {
  const cols = [{ x: 100, h: 38 }, { x: 200, h: 80 }, { x: 300, h: 124 }].map(c => ({ ...c, y: 226 - c.h, w: 46 }));
  const trend = new P().M(40, 150).C(130, 142, 250, 100, 352, 34);
  const leafA = new P().M(100, 178).C(91, 179, 87, 175, 87, 169).C(95, 168, 99, 172, 100, 178).Z();
  const leafB = new P().M(100, 175).C(108, 175, 111, 171, 111, 166).C(104, 165, 100, 169, 100, 175).Z();
  const mark = [new P().M(94, 121).C(94, 114, 98, 110, 106, 110).C(106, 117, 102, 121, 94, 121).Z(), new P().M(94, 121).L(101, 115)];
  const coin = [100, 116];

  return g([
    path(trend, {
      stroke: K.soil, strokeOp: 0.4, sw: 2, cap: 'round', dash: [5, 5],
      trim: kf([40, 0, 'inOut'], [66, 100]),
      dashOffset: kf([INTRO, 0, 'lin'], [END, -40]),
    }),
    g([path(poly([[352, 34], [339, 36], [347, 46]]), { fill: K.soil, fillOp: 0.55 })], {
      a: [346, 39], p: kf([62, [346, 39], 'hold'], [INTRO, [346, 39], 'inOut'], [INTRO + 60, [349, 36], 'inOut'], [INTRO + 120, [346, 39], 'inOut'], [INTRO + 180, [349, 36], 'inOut'], [END, [346, 39]]),
      s: kf([62, [0, 0], 'back'], [72, [100, 100]]),
    }),
    cols.map((c, i) => g(Block(c), { p: kf([i * 6, [0, 22], 'out'], [i * 6 + 22, [0, 0]]), o: kf([i * 6, 0, 'out'], [i * 6 + 12, 100]) })),
    g([
      path(new P().M(100, 187).L(100, 175), { stroke: K.soilDark, sw: 2.4, cap: 'round' }),
      g([
        path(leafA, { fill: K.soil }),
        path(leafB, { fill: K.leafLight }),
      ], { a: [100, 177], p: [100, 177], r: cycle([0, 4, 0, -3]) }),
    ], pop([100, 187], 22, 16)),
    path(new P().M(100, 160).L(100, 138), {
      stroke: K.ink, strokeOp: 0.5, sw: 1.6, cap: 'round', dash: [3, 4],
      trim: kf([30, 0, 'out'], [42, 100]),
      dashOffset: kf([INTRO, 0, 'lin'], [END, 28]),
    }),
    g([
      g([
        circle(...coin, 17, { fill: K.spring, stroke: K.ink, sw: 2 }),
        circle(...coin, 11, { stroke: K.ink, strokeOp: 0.45, sw: 1.5 }),
        path(mark, { stroke: K.ink, sw: 1.5, cap: 'round', join: 'round' }),
      ], { a: coin, p: coin, s: beat(INTRO + 40, INTRO + 160, [[100, 100], [-100, 100], [100, 100]], 'inOut') }),
    ], {
      a: coin,
      p: kf([12, [coin[0], coin[1] - 34], 'soft'], [32, coin]),
      o: kf([12, 0, 'out'], [20, 100]),
    }),
    Tree([200, 148], { s: .95, grow: 24, sway: 2 }),
    Tree([288, 104], { s: .8, grow: 30, sway: -2.2 }),
    Tree([306, 110], { s: 1.3, grow: 34, sway: 1.6 }),
  ]);
}

// ── Scene 3: standards as three checked layers ─────────────────────────────────
// A policy document sits on one closed stack; it folds away and the stack lifts apart into
// climate, nature and people, each ticked. Loop: the layers breathe in a wave, the cloud drifts
// and each tick is re-checked in turn.
function standards() {
  const GAP = 68;
  const [climate, nature, people] = [-1, 0, 1].map(i => ({ x: 172, y: 146 + i * GAP, w: 104 }));
  const layer = (tile, shift, i, parts) => g([
    Block({ ...tile, h: 9, top: tile.top }),
    g(parts, { o: kf([30 + i * 5, 0, 'out'], [48 + i * 5, 100]) }),
  ], {
    p: kf([10, [0, shift], 'soft'], [46, [0, 0], 'hold'], [INTRO + i * 24, [0, 0], 'inOut'], [INTRO + 50 + i * 24, [0, -5], 'inOut'], [INTRO + 100 + i * 24, [0, 0], 'hold'], [END, [0, 0]]),
  });
  const check = (l, i) => {
    const at = INTRO + 30 + i * 50;
    return g([
      path(new P().M(l.x + l.w + 6, l.y).L(318, l.y), { stroke: K.ink, strokeOp: 0.45, sw: 1.6, cap: 'round', dash: [3, 4] }),
      g([circle(334, l.y, 14, { fill: K.soil })], { a: [334, l.y], p: [334, l.y], s: beat(at, at + 24, [[100, 100], [114, 114], [100, 100]], 'out') }),
      path(poly([[327.5, l.y + .5], [332, l.y + 5], [340, l.y - 4]], false), {
        stroke: '#ffffff', sw: 2.4, cap: 'round', join: 'round',
        trim: kf([INTRO, 100, 'hold'], [at, 0, 'out'], [at + 18, 100, 'hold'], [END, 100]),
      }),
    ], { p: kf([40 + i * 6, [-12, 0], 'out'], [58 + i * 6, [0, 0]]), o: kf([40 + i * 6, 0, 'out'], [52 + i * 6, 100]) });
  };
  const doc = new P().M(150, 60).L(182, 60).L(196, 74).L(196, 126).C(196, 128.21, 194.21, 130, 192, 130)
    .L(150, 130).C(147.79, 130, 146, 128.21, 146, 126).L(146, 64).C(146, 61.79, 147.79, 60, 150, 60).Z();

  return g([
    layer({ ...people, top: K.grassSoft }, -GAP, 2, [
      House(on(people, -.36, .52), { s: 1.15, at: 34 }),
      House(on(people, .36, .34), { s: 1.05, at: 38 }),
      Person(on(people, .02, .82), { at: 42, hop: INTRO + 70 }),
      Person(on(people, .74, .5), { at: 44, hop: INTRO + 170 }),
    ]),
    layer(nature, 0, 1, [
      Tree(on(nature, -.5, .5), { s: .8, grow: 32, sway: 2.4 }),
      Tree(on(nature, .52, .16), { s: .75, grow: 36, sway: -2 }),
      Tree(on(nature, .08, .6), { grow: 40, sway: 1.8 }),
    ]),
    layer({ ...climate, top: K.air }, GAP, 0, [
      ellipse(176, 96, 30, 9, { fill: K.ink, op: 0.1 }),
      g([circle(198, 50, 13, { fill: K.spring })], { a: [198, 50], p: [198, 50], s: cycle([[100, 100], [108, 108]]) }),
      g([
        circle(152, 64.5, 10, { fill: '#ffffff' }),
        circle(168.5, 58.6, 15, { fill: '#ffffff' }),
        circle(186, 63, 11.5, { fill: '#ffffff' }),
        rect(152, 62, 36, 12, 0, { fill: '#ffffff' }),
      ], { p: cycle([[0, 0], [9, 0]]) }),
    ]),
    [climate, nature, people].map(check),
    // The policy document only exists at the start of the intro.
    g([
      ellipse(174, 148, 26, 9, { fill: K.ink, op: 0.12 }),
      path(doc, { fill: '#ffffff', stroke: K.ink, sw: 2, join: 'round' }),
      path(poly([[182, 60], [182, 74], [196, 74]], false), { fill: K.wallShade, stroke: K.ink, sw: 2, join: 'round' }),
      path([new P().M(156, 84).L(178, 84), new P().M(156, 94).L(186, 94), new P().M(156, 104).L(174, 104)], { stroke: K.soil, sw: 2.6, cap: 'round' }),
      circle(194, 122, 13, { fill: K.spring, stroke: K.ink, sw: 2 }),
      path(poly([[188, 122.5], [192.2, 126.7], [199.5, 118.5]], false), { stroke: K.ink, sw: 2.2, cap: 'round', join: 'round' }),
    ], {
      a: [171, 130], p: kf([6, [171, 130], 'in'], [22, [171, 116]]),
      s: kf([6, [100, 100], 'in'], [22, [60, 60]]),
      o: kf([6, 100, 'in'], [22, 0, 'hold'], [END, 0]),
    }),
  ]);
}

const out = new URL('../public/lottie/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const [name, build] of Object.entries({ place, pipeline, standards })) {
  const scene = build();
  writeFileSync(new URL(`${name}.json`, out), JSON.stringify(lottie(name, scene)));
  writeFileSync(new URL(`${name}.svg`, out), poster(scene));
  console.log(`public/lottie/${name}.json + .svg`);
}
