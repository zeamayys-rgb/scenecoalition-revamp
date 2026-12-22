// Builds the product logo animations played on hover in /about's "How we help" rows (LogoMotion).
// Not NbS Tool: public/lottie/logo-tool.json (and its poster logo-tool.svg) is the official icon Lottie from
// SCeNe Product Logo/nbs-logo-motion, copied in as is. Its rest pose is frame 60 and its hover cycle is
// marked "hover"; LogoMotion reads that marker. Running this script never touches it.
//   node scripts/logo-lottie.mjs
// Reads each product's mark (the <g id="mark"> of its SVG in public/images/products) and writes
// public/lottie/logo-<slug>.json (the animation) and public/lottie/logo-<slug>.svg (the rest frame,
// shown without scripting, under reduced motion and while the player loads).
//
// One cycle, 60fps, frames 0–END, starting and ending on the rest pose, so the player can stop at
// the end of any cycle without a jump. Each top-level group of the mark is one layer; MOTION says how
// it moves. The marks use absolute M, L, C, Q and Z only (checked on 2026-12-16); anything else throws.
// ponytail: a polygon-and-curve converter, not a general SVG importer; use a Bodymovin export if a mark gains transforms or masks.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const FPS = 60, END = 96;          // a 1.6s cycle
const PAD_X = 8, PAD_Y = 16;       // headroom around the 80 x 76 mark box, so parts can lift
const W = 80 + PAD_X * 2, H = 76 + PAD_Y + 4;

const EASE = { out: [0.16, 1, 0.3, 1], inOut: [0.65, 0, 0.35, 1], in: [0.5, 0, 0.75, 0], back: [0.34, 1.56, 0.64, 1] };

// Per product: for each group id, keyframes [frame, value, ease] of `y` (lift, in units) and/or `s` (scale %),
// and the pivot scale grows from (`bottom` or `center` of the group's box).
// `solid` lists faces with a cut-out (the check in the block, the stem's notch in the tile and soil): each gets an
// underlay of its own colour, its convex hull, so a part that moves away uncovers the face instead of the page.
const MOTION = {
  // The block lifts and lands; the check is stamped again as it lands.
  criteria: {
    block: { y: [[0, 0, 'out'], [24, -7, 'in'], [44, 0]] },
    check: { y: [[0, 0, 'out'], [24, -7, 'in'], [44, 0]], s: [[0, 100, 'in'], [12, 0, 'hold'], [44, 0, 'back'], [70, 100]], pivot: 'center' },
    solid: ['block-top'],
  },
  // Projects move along the pipeline: each column rises in turn.
  portfolio: Object.fromEntries([1, 2, 3, 4].map((n, i) => {
    const t = i * 10;
    return [`project-${n}`, { y: [[0, 0, 'hold'], [t, 0, 'out'], [t + 18, -4, 'inOut'], [t + 44, 0]] }];
  })),
  // The sprout draws back into the soil and grows again, with a little overshoot.
  incubator: {
    sprout: { s: [[0, 100, 'in'], [18, 0, 'hold'], [26, 0, 'back'], [72, 100]], pivot: 'bottom' },
    solid: ['tile-top', 'soil-soil'],
  },
};

const SOURCES = {
  criteria: 'public/images/products/nbs-criteria.svg',
  portfolio: 'public/images/products/nbs-portfolio.svg',
  incubator: 'public/images/products/nbs-incubator-icon.svg',
};

// ── SVG → Lottie paths ─────────────────────────────────────────────────────────
function parsePath(d) {
  const tok = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g);
  const subs = []; let cur, cmd, i = 0, x = 0, y = 0;
  const num = () => +tok[i++];
  const vtx = (vx, vy, inT = [0, 0]) => { cur.v.push([vx + PAD_X, vy + PAD_Y]); cur.i.push(inT); cur.o.push([0, 0]); };
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    if (!'MLCQZ'.includes(cmd)) throw new Error(`unsupported path command ${cmd}`);
    if (cmd === 'M') { cur = { v: [], i: [], o: [], c: false }; subs.push(cur); x = num(); y = num(); vtx(x, y); cmd = 'L'; }
    else if (cmd === 'L') { x = num(); y = num(); vtx(x, y); }
    else if (cmd === 'C' || cmd === 'Q') {
      let c1, c2; const p0 = [x, y];
      if (cmd === 'C') { c1 = [num(), num()]; c2 = [num(), num()]; x = num(); y = num(); }
      else { const q = [num(), num()]; x = num(); y = num(); c1 = [p0[0] + 2 / 3 * (q[0] - p0[0]), p0[1] + 2 / 3 * (q[1] - p0[1])]; c2 = [x + 2 / 3 * (q[0] - x), y + 2 / 3 * (q[1] - y)]; }
      cur.o[cur.o.length - 1] = [c1[0] - p0[0], c1[1] - p0[1]];
      vtx(x, y, [c2[0] - x, c2[1] - y]);
    } else if (cmd === 'Z') {
      const [a, b] = [cur.v[0], cur.v.at(-1)];
      if (cur.v.length > 1 && Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6) { cur.v.pop(); cur.o.pop(); cur.i[0] = cur.i.pop(); }
      cur.c = true; x = cur.v[0][0] - PAD_X; y = cur.v[0][1] - PAD_Y;
    }
  }
  return subs;
}

const TR = { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 }, sk: { a: 0, k: 0 }, sa: { a: 0, k: 0 } };
const hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16) / 255).concat(1);
const still = k => ({ a: 0, k });
const anim = (keys, wrap) => ({
  a: 1,
  k: keys.map(([t, v, ease = 'out'], n) => {
    const key = { t, s: wrap(v) };
    if (n === keys.length - 1) return key;
    if (ease === 'hold') return { ...key, h: 1 };
    const [x1, y1, x2, y2] = EASE[ease];
    return { ...key, o: { x: [x1], y: [y1] }, i: { x: [x2], y: [y2] } };
  }),
});

// Top-level groups of <g id="mark">, each with its paths in drawing order.
function markGroups(svg) {
  const mark = svg.slice(svg.indexOf('<g id="mark">'), svg.includes('<g id="wordmark">') ? svg.indexOf('<g id="wordmark">') : svg.lastIndexOf('</svg>'));
  const groups = [...mark.matchAll(/<g id="([^"]+)">((?:(?!<g)[\s\S])*?)<\/g>/g)];
  return { mark: mark.trim(), groups: groups.map(([, id, body]) => ({ id, paths: [...body.matchAll(/<path id="([^"]+)"[^>]*fill="(#[0-9A-Fa-f]{6})"[^>]*\sd="([^"]+)"/g)].map(([, pid, fill, d]) => ({ id: pid, fill, subs: parsePath(d) })) })) };
}

// Monotone-chain convex hull of a face's vertices: the face with its cut-outs filled.
function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => list.reduce((h, q) => { while (h.length > 1 && cross(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); return h; }, []);
  const lower = half(p), upper = half([...p].reverse());
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

function layer(group, ind, motion = {}, solid = []) {
  const pts = group.paths.flatMap(p => p.subs.flatMap(s => s.v));
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const pivot = [cx, motion.pivot === 'center' ? (Math.min(...ys) + Math.max(...ys)) / 2 : Math.max(...ys)];
  const r2 = n => Math.round(n * 100) / 100;
  return {
    ddd: 0, ind, ty: 4, nm: group.id, sr: 1, ip: 0, op: END + 1, st: 0, bm: 0,
    ks: {
      o: still(100), r: still(0),
      a: still([r2(pivot[0]), r2(pivot[1]), 0]),
      p: motion.y ? anim(motion.y, v => [r2(pivot[0]), r2(pivot[1] + v), 0]) : still([r2(pivot[0]), r2(pivot[1]), 0]),
      s: motion.s ? anim(motion.s, v => [v, v, 100]) : still([100, 100, 100]),
    },
    // Lottie draws the first shape on top, so SVG order is reversed; underlays go last, beneath everything.
    shapes: [...group.paths.map((p, n) => ({
      ty: 'gr', nm: `${group.id}-${n}`,
      it: [
        ...p.subs.map(s => ({ ty: 'sh', ks: still({ i: s.i.map(q => q.map(r2)), o: s.o.map(q => q.map(r2)), v: s.v.map(q => q.map(r2)), c: s.c }) })),
        { ty: 'fl', c: still(hex(p.fill)), o: still(100), r: 1 },
        TR,
      ],
    })).reverse(), ...group.paths.filter(p => solid.includes(p.id)).map(p => {
      const v = hull(p.subs.flatMap(sub => sub.v)).map(q => q.map(r2));
      return { ty: 'gr', nm: `${p.id}-underlay`, it: [{ ty: 'sh', ks: still({ i: v.map(() => [0, 0]), o: v.map(() => [0, 0]), v, c: true }) }, { ty: 'fl', c: still(hex(p.fill)), o: still(100), r: 1 }, TR] };
    })],
  };
}

mkdirSync('public/lottie', { recursive: true });
for (const [slug, file] of Object.entries(SOURCES)) {
  const { mark, groups } = markGroups(readFileSync(file, 'utf8'));
  const { solid = [], ...motion } = MOTION[slug];
  for (const id of Object.keys(motion)) if (!groups.some(g => g.id === id)) throw new Error(`${slug}: no group ${id}`);
  for (const id of solid) if (!groups.some(g => g.paths.some(p => p.id === id))) throw new Error(`${slug}: no path ${id}`);
  // Lottie draws the first layer on top; SVG draws the last element on top.
  const layers = groups.map((g, n) => layer(g, n + 1, motion[g.id], solid)).reverse().map((l, n) => ({ ...l, ind: n + 1 }));
  writeFileSync(`public/lottie/logo-${slug}.json`, JSON.stringify({ v: '5.7.0', fr: FPS, ip: 0, op: END + 1, w: W, h: H, nm: `logo-${slug}`, ddd: 0, assets: [], layers }));
  writeFileSync(`public/lottie/logo-${slug}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><g transform="translate(${PAD_X} ${PAD_Y})">${mark.replace(/ id="[^"]*"/g, '')}</g></svg>\n`);
  console.log(`logo-${slug}: ${groups.length} layers, ${groups.reduce((n, g) => n + g.paths.length, 0)} paths`);
}
