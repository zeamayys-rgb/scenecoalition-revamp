'use client';

// Isometric illustrations for the three audience paths (AudienceFork).
// One shared "land tile" language, drawn in a 2:1 projection: a top face with
// half-width w has half-height w/2. All three sit on a 400x300 canvas.
//
// The markup is the finished scene. On devices that can hover (and allow
// motion) GSAP rewinds each scene to an opening state and plays it forward
// while the card is hovered or focused; everyone else sees the finished scene.

import { useEffect, useId, useRef } from 'react';
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(DrawSVGPlugin);

const K = {
  grass: '#a9e2c6', grassSoft: '#c6ecd9', air: '#c3e8e6', water: '#e6f8fb', waterDeep: '#b9e3ea',
  turf: '#2f9477', turfDark: '#1f7d65', soil: '#066653', soilDark: '#044c3e', ink: '#041a14',
  leafLight: '#0a8f74', spring: '#5fe6a0', wall: '#fff', wallShade: '#d7e9e1',
};

type Pt = [number, number];
type Tile = { x: number; y: number; w: number };

// Point on a tile's top face; u and v run -1..1 along the two ground axes.
const on = (t: Tile, u: number, v: number): Pt => [t.x + ((u - v) * t.w) / 2, t.y + ((u + v) * t.w) / 4];
const pts = (list: Pt[]) => list.map(p => p.join(',')).join(' ');

function Block({ x, y, w, h, top = K.grass }: Tile & { h: number; top?: string }) {
  const d = w / 2;
  const turf = h >= 16 ? 6 : 0;
  return <g>
    <path d={`M${x - w} ${y}L${x} ${y + d}v${h}L${x - w} ${y + h}Z`} fill={K.soil} />
    <path d={`M${x + w} ${y}L${x} ${y + d}v${h}L${x + w} ${y + h}Z`} fill={K.soilDark} />
    {turf > 0 && <>
      <path d={`M${x - w} ${y}L${x} ${y + d}v${turf}L${x - w} ${y + turf}Z`} fill={K.turf} />
      <path d={`M${x + w} ${y}L${x} ${y + d}v${turf}L${x + w} ${y + turf}Z`} fill={K.turfDark} />
    </>}
    <path d={`M${x} ${y - d}L${x + w} ${y}L${x} ${y + d}L${x - w} ${y}Z`} fill={top} />
  </g>;
}

function Tree({ p: [x, y], s = 1 }: { p: Pt; s?: number }) {
  return <g>
    <ellipse cx={x + 2 * s} cy={y} rx={10 * s} ry={4.5 * s} fill={K.ink} opacity=".14" />
    <path d={`M${x} ${y}v${-14 * s}`} stroke={K.soilDark} strokeWidth={2.6 * s} strokeLinecap="round" />
    <circle cx={x} cy={y - 23 * s} r={11.5 * s} fill={K.soil} />
    <circle cx={x - 3.5 * s} cy={y - 26.5 * s} r={5.5 * s} fill={K.leafLight} />
  </g>;
}

function House({ p: [x, y], s = 1 }: { p: Pt; s?: number }) {
  const a = 11 * s, wall = 10 * s, top = y - wall;
  return <g>
    <ellipse cx={x + 3 * s} cy={y + 2 * s} rx={15 * s} ry={6 * s} fill={K.ink} opacity=".12" />
    <path d={`M${x - a} ${y}L${x} ${y + a / 2}V${top + a / 2}L${x - a} ${top}Z`} fill={K.wall} />
    <path d={`M${x + a} ${y}L${x} ${y + a / 2}V${top + a / 2}L${x + a} ${top}Z`} fill={K.wallShade} />
    <path d={`M${x - a - 2} ${top}L${x} ${top + a / 2 + 1}L${x} ${top - a}Z`} fill={K.soilDark} />
    <path d={`M${x + a + 2} ${top}L${x} ${top + a / 2 + 1}L${x} ${top - a}Z`} fill={K.ink} />
  </g>;
}

function Person({ p: [x, y] }: { p: Pt }) {
  return <g>
    <ellipse cx={x + 1} cy={y} rx="5" ry="2.2" fill={K.ink} opacity=".14" />
    <rect x={x - 3} y={y - 11} width="6" height="11" rx="3" fill={K.soil} />
    <circle cx={x} cy={y - 14.5} r="3.2" fill={K.ink} />
  </g>;
}

// DrawSVG animates the dash pattern, so a dashed line can't be drawn directly.
// The dashed line is shown through this mask and the mask's solid stroke is drawn instead.
function DrawMask({ id, children }: { id: string; children: React.ReactNode }) {
  return <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="300">{children}</mask>;
}

type Build = (tl: gsap.core.Timeline) => void;

// A place, mapped: forest, river and village with a marked project boundary.
// Opens unmapped; hover draws the boundary corner by corner, then drops the pin.
function Place({ id }: { id: string }) {
  const t = { x: 200, y: 156, w: 150 };
  const area: Pt[] = [on(t, -.9, -.86), on(t, -.04, -.86), on(t, -.12, .1), on(t, -.3, .72), on(t, -.9, .72)];
  return <>
    <Block {...t} h={28} />
    <polygon points={pts([on(t, .16, 1), on(t, .42, 1), [on(t, .42, 1)[0], on(t, .42, 1)[1] + 28], [on(t, .16, 1)[0], on(t, .16, 1)[1] + 28]])} fill={K.waterDeep} />
    <polygon points={pts([on(t, .1, -1), on(t, .22, -.4), on(t, .06, .25), on(t, .16, 1), on(t, .42, 1), on(t, .32, .25), on(t, .48, -.4), on(t, .36, -1)])} fill={K.water} />
    <DrawMask id={id}><polygon className="draw" points={pts(area)} fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" /></DrawMask>
    <polygon className="area" points={pts(area)} fill={K.spring} fillOpacity=".38" />
    <polygon points={pts(area)} fill="none" stroke={K.ink} strokeWidth="1.6" strokeDasharray="5 4" strokeLinejoin="round" mask={`url(#${id})`} />
    {area.map(([x, y]) => <circle className="dot" key={`${x}-${y}`} cx={x} cy={y} r="3.2" fill="#fff" stroke={K.ink} strokeWidth="1.6" />)}
    <Tree p={on(t, -.6, -.62)} />
    <Tree p={on(t, -.26, -.6)} s={.85} />
    <Tree p={on(t, .74, -.6)} s={.8} />
    <Tree p={on(t, -.76, -.2)} s={.9} />
    <Tree p={on(t, -.4, -.18)} s={1.1} />
    <Tree p={on(t, -.7, .32)} />
    <Tree p={on(t, -.44, .42)} s={.85} />
    <House p={on(t, .74, .06)} s={1.3} />
    <House p={on(t, .64, .64)} s={1.15} />
    <Person p={on(t, .9, .46)} />
    <Person p={on(t, .52, .9)} />
    <g transform="translate(168 84)"><g className="pin">
      <path d="M0 0C-9-13-13-19-13-27a13 13 0 1 1 26 0c0 8-4 14-13 27Z" fill={K.spring} stroke={K.ink} strokeWidth="2" strokeLinejoin="round" />
      <circle cy="-27" r="4.6" fill="#fff" stroke={K.ink} strokeWidth="2" />
    </g></g>
  </>;
}

const buildPlace: Build = tl => tl
  // Linear draw so each corner marker can land as the line reaches it (corners sit ~18% apart along the outline).
  .fromTo('.draw', { drawSVG: '0%' }, { drawSVG: '100%', duration: .9, ease: 'none' })
  .from('.dot', { scale: 0, transformOrigin: '50% 50%', duration: .25, ease: 'back.out(3)', stagger: .16 }, 0)
  .from('.area', { opacity: 0, duration: .3 }, '-=.1')
  .from('.pin', { scale: 0, transformOrigin: '50% 100%', duration: .45, ease: 'back.out(2.2)' }, '-=.1');

// A pipeline of projects at different stages, seeded by finance.
// Opens without the trend; hover draws the arrow.
function Pipeline({ id }: { id: string }) {
  const cols = [{ x: 100, h: 38 }, { x: 200, h: 80 }, { x: 300, h: 124 }].map(c => ({ ...c, y: 226 - c.h, w: 46 }));
  const trend = 'M40 150C130 142 250 100 352 34';
  return <>
    <DrawMask id={id}><path className="draw" d={trend} fill="none" stroke="#fff" strokeWidth="6" /></DrawMask>
    <path d={trend} fill="none" stroke={K.soil} strokeOpacity=".4" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" mask={`url(#${id})`} />
    <path className="head" d="M352 34l-13 2 8 10Z" fill={K.soil} fillOpacity=".55" />
    {cols.map(c => <Block key={c.x} {...c} />)}
    <path d="M100 187v-12" stroke={K.soilDark} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M100 178c-9 1-13-3-13-9 8-1 12 3 13 9Z" fill={K.soil} />
    <path d="M100 175c8 0 11-4 11-9-7-1-11 3-11 9Z" fill={K.leafLight} />
    <path d="M100 160v-22" stroke={K.ink} strokeOpacity=".5" strokeWidth="1.6" strokeDasharray="3 4" strokeLinecap="round" />
    <circle cx="100" cy="116" r="17" fill={K.spring} stroke={K.ink} strokeWidth="2" />
    <circle cx="100" cy="116" r="11" fill="none" stroke={K.ink} strokeOpacity=".45" strokeWidth="1.5" />
    <path d="M94 121c0-7 4-11 12-11 0 7-4 11-12 11Zm0 0 7-6" fill="none" stroke={K.ink} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <Tree p={[200, 148]} s={.95} />
    <Tree p={[288, 104]} s={.8} />
    <Tree p={[306, 110]} s={1.3} />
  </>;
}

const buildPipeline: Build = tl => tl
  .fromTo('.draw', { drawSVG: '0%' }, { drawSVG: '100%', duration: .8, ease: 'power2.inOut' })
  .from('.head', { scale: 0, transformOrigin: '50% 50%', duration: .3, ease: 'back.out(3)' }, '-=.12');

// Standards as three checked layers: climate, biodiversity, social.
// Opens as one closed layer under a policy document; hover lifts the layers apart.
const LAYER_GAP = 68;

function Standards() {
  const layers = [-1, 0, 1].map(i => ({ x: 172, y: 146 + i * LAYER_GAP, w: 104 }));
  const [climate, nature, people] = layers;
  return <>
    <g className="layer" data-shift={-LAYER_GAP}>
      <Block {...people} h={9} top={K.grassSoft} />
      <g className="items">
        <House p={on(people, -.36, .52)} s={1.15} />
        <House p={on(people, .36, .34)} s={1.05} />
        <Person p={on(people, .02, .82)} />
        <Person p={on(people, .74, .5)} />
      </g>
    </g>
    <g className="layer" data-shift={0}>
      <Block {...nature} h={9} />
      <g className="items">
        <Tree p={on(nature, -.5, .5)} s={.8} />
        <Tree p={on(nature, .52, .16)} s={.75} />
        <Tree p={on(nature, .08, .6)} />
      </g>
    </g>
    <g className="layer" data-shift={LAYER_GAP}>
      <Block {...climate} h={9} top={K.air} />
      <g className="items">
        <ellipse cx="176" cy="96" rx="30" ry="9" fill={K.ink} opacity=".1" />
        <circle cx="198" cy="50" r="13" fill={K.spring} />
        <path d="M150 74a10 10 0 0 1 4-19 15 15 0 0 1 28-3 11.5 11.5 0 0 1 8 22Z" fill="#fff" />
      </g>
    </g>
    {layers.map(l => <g className="check" key={l.y}>
      <path d={`M${l.x + l.w + 6} ${l.y}H318`} stroke={K.ink} strokeOpacity=".45" strokeWidth="1.6" strokeDasharray="3 4" strokeLinecap="round" />
      <circle cx="334" cy={l.y} r="14" fill={K.soil} />
      <path d={`M327.5 ${l.y + .5}l4.5 4.5 8-9`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </g>)}
    {/* Policy document. Only part of the closed opening state, so it is hidden unless GSAP shows it. */}
    <g className="policy" opacity="0">
      <ellipse cx="174" cy="148" rx="26" ry="9" fill={K.ink} opacity=".12" />
      <path d="M150 60h32l14 14v52a4 4 0 0 1-4 4h-42a4 4 0 0 1-4-4V64a4 4 0 0 1 4-4Z" fill="#fff" stroke={K.ink} strokeWidth="2" strokeLinejoin="round" />
      <path d="M182 60v14h14" fill={K.wallShade} stroke={K.ink} strokeWidth="2" strokeLinejoin="round" />
      <path d="M156 84h22M156 94h30M156 104h18" stroke={K.soil} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="194" cy="122" r="13" fill={K.spring} stroke={K.ink} strokeWidth="2" />
      <path d="M188 122.5l4.2 4.2 7.3-8.2" fill="none" stroke={K.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </>;
}

const buildStandards: Build = tl => tl
  .fromTo('.policy', { opacity: 1, scale: 1, y: 0 }, { opacity: 0, scale: .6, y: -14, transformOrigin: '50% 100%', duration: .25, ease: 'power2.in' })
  .from('.layer', { y: (_, el: Element) => Number((el as SVGElement).dataset.shift), duration: .6, ease: 'back.out(1.4)' }, .12)
  .from('.items', { opacity: 0, duration: .3, stagger: .08 }, '-=.35')
  .from('.check', { opacity: 0, x: -10, duration: .3, stagger: .1 }, '-=.3');

const scenes = {
  place: { Scene: Place, build: buildPlace },
  pipeline: { Scene: Pipeline, build: buildPipeline },
  standards: { Scene: Standards, build: buildStandards },
};

// Decorative: the card heading states the persona. `product` is the offer the card leads to.
export default function PersonaArt({ type, product }: { type: keyof typeof scenes; product: string }) {
  const root = useRef<HTMLDivElement>(null);
  const id = `art-${useId().replace(/[^\w-]/g, '')}`;
  const { Scene } = scenes[type];

  useEffect(() => {
    const el = root.current;
    const link = el?.closest('a');
    if (!el || !link) return;

    const mm = gsap.matchMedia();
    mm.add('(hover: hover) and (prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ paused: true });
      scenes[type].build(tl);
      tl.from('.fork-product', { autoAlpha: 0, y: 6, duration: .3 }, '-=.15');

      const open = () => tl.timeScale(1).play();
      const close = () => tl.timeScale(1.8).reverse();
      link.addEventListener('mouseenter', open);
      link.addEventListener('mouseleave', close);
      link.addEventListener('focus', open);
      link.addEventListener('blur', close);
      return () => {
        link.removeEventListener('mouseenter', open);
        link.removeEventListener('mouseleave', close);
        link.removeEventListener('focus', open);
        link.removeEventListener('blur', close);
      };
    }, el);
    return () => mm.revert();
  }, [type]);

  return <div className="fork-art" ref={root}>
    <svg viewBox="0 0 400 300" aria-hidden="true"><Scene id={id} /></svg>
    {/* ponytail: name badge stands in for the official product logo; swap for an <Image> once the logo files are supplied. */}
    <span className="fork-product" aria-hidden="true">{product}</span>
  </div>;
}
