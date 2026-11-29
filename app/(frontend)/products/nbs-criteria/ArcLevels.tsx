'use client';

import { useState } from 'react';
import { arcCuts, arcs, levels } from '@/lib/nbs-criteria';
import type { ArcId, LevelId } from '@/lib/nbs-criteria';
import { SelectLink } from './Explorer';
import { arcShort, t } from './strings';

// The half-circle in the primer: hub, inner ring (Minimum), outer ring (Enhanced), and a strip under the base line for the level names. Units are the SVG's own; this is its only geometry.
const RINGS = { width: 720, height: 384, cx: 360, cy: 360, hub: 84, inner: 232, outer: 360 };
const BAND: Record<LevelId, [number, number]> = { minimum: [RINGS.hub, RINGS.inner], enhanced: [RINGS.inner, RINGS.outer] };
const halfRing = (from: number, to: number) => `M${RINGS.cx - to} ${RINGS.cy}A${to} ${to} 0 0 1 ${RINGS.cx + to} ${RINGS.cy}L${RINGS.cx + from} ${RINGS.cy}A${from} ${from} 0 0 0 ${RINGS.cx - from} ${RINGS.cy}Z`;
// A ring is cut into wedges, one per activity, left to right in the publication's order, at the publication's cut lines (arcCuts).
const at = (turn: number, r: number) => ({ x: RINGS.cx + r * Math.cos(Math.PI * (1 - turn)), y: RINGS.cy - r * Math.sin(Math.PI * (1 - turn)) });
const spot = (level: LevelId, start: number, end: number) => {
  const [from, to] = BAND[level], r = (from + to) / 2, turn = (start + end) / 2, p = at(turn, r), slope = Math.PI * (1 - turn);
  // Room for a line of text: near the top of the ring the wedge's own width limits it, near the base the ring's thickness does.
  const room = Math.min((to - from) / Math.abs(Math.cos(slope)), (Math.PI * r * (end - start)) / Math.sin(slope), 216) - 16;
  return { left: `${(p.x / RINGS.width) * 100}%`, top: `${(p.y / RINGS.height) * 100}%`, width: `${(room / RINGS.width) * 100}%` };
};

// The arc list beside the half-circle. Text sits on the rings from a drawing width of 39rem.
// With no arc chosen the half-circle explains the two levels. Choosing an arc cuts each ring into that
// arc's activities, grouped by level as in the publication. On the rings a long activity is a short label (strings.ts); the publication's
// wording is the list under the drawing, which is what narrow screens and screen readers get.
export default function ArcLevels({ heading, intro, introText }: { heading: string; intro: string; introText: string }) {
  const [chosen, setChosen] = useState<ArcId | null>(null);
  const arc = arcs.find((a) => a.id === chosen);
  return <div className="mt-20 flex flex-col gap-x-12 gap-y-20 xl:flex-row xl:items-center">
    <div className="xl:w-5/12">
      <h3 className={heading}>{t.primer.arcs.heading}</h3>
      <p className={intro}>{introText} {t.primer.arcs.hint}</p>
      <ol className="m-0 grid list-none gap-x-8 border-b border-line p-0 sm:grid-cols-2" lang="en">
        {arcs.map((a) => <li key={a.id} className="border-t border-line">
          {/* Chosen is the tint plus an ink bar, never colour alone. */}
          <button type="button" aria-pressed={chosen === a.id} onClick={() => setChosen(chosen === a.id ? null : a.id)} className="group flex h-full w-full cursor-pointer items-start gap-3 border-0 border-l-4 border-transparent bg-transparent py-4 pl-2 pr-0 text-left text-ink aria-pressed:border-ink aria-pressed:bg-primary-tint">
            <span className="w-7 flex-none font-display text-4xl font-semibold leading-none text-primary" aria-hidden="true">{a.id}</span>
            <span>
              <strong className="block font-semibold leading-snug group-hover:underline"><span className="sr-only">{t.arc(a.id)}: </span>{a.name}</strong>
              {/* The summary is the publication's wording, so it is cut off by CSS after two lines, not rewritten. The explorer shows it in full. */}
              <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{a.summary}</span>
            </span>
          </button>
        </li>)}
      </ol>
    </div>

    <div className="@container xl:w-7/12" aria-live="polite">
      <div className="relative mx-auto max-w-3xl">
        <h3 className={`${heading} @[39rem]:absolute @[39rem]:inset-x-0 @[39rem]:bottom-[8%] @[39rem]:text-center @[39rem]:text-[3cqw] @[39rem]:leading-none`}>
          {arc ? <><span className={`@[39rem]:block @[39rem]:font-sans @[39rem]:text-xs @[39rem]:font-semibold`}>{t.primer.arcs.one} </span><span className={`@[39rem]:text-[6cqw]`}>{arc.id}</span><span className={`@[39rem]:sr-only`}>: {arc.name}</span></> : t.primer.levels.heading}
        </h3>
        <svg className={`mt-8 block w-full @[39rem]:mt-0`} viewBox={`0 0 ${RINGS.width} ${RINGS.height}`} aria-hidden="true">
          <path className="fill-primary" d={halfRing(...BAND.enhanced)} />
          <path className="fill-primary-tint stroke-surface stroke-2" d={halfRing(...BAND.minimum)} />
          <path className="fill-surface" d={halfRing(0, RINGS.hub)} />
          {levels.map((level) => {
            const [from, to] = BAND[level.id], cuts = arc ? arcCuts[arc.id][level.id] : [], ink = level.id === 'enhanced' ? 'fill-surface' : 'fill-ink';
            return <g key={level.id}>
              {cuts.map((cut) => <line key={cut} className="stroke-surface stroke-2" x1={at(cut, from).x} y1={at(cut, from).y} x2={at(cut, to).x} y2={at(cut, to).y} />)}
              {arc
                ? [-1, 1].map((side) => <text key={side} className="fill-ink text-sm font-semibold uppercase tracking-widest" x={RINGS.cx + (side * (from + to)) / 2} y={RINGS.cy + 18} textAnchor="middle">{level.label}</text>)
                : <text className={`${ink} text-3xl font-semibold @[39rem]:hidden`} x={RINGS.cx} y={RINGS.cy - (from + to) / 2} textAnchor="middle" dominantBaseline="central">{level.label}</text>}
            </g>;
          })}
        </svg>
        {arc
          ? <>
            {/* Short labels on the rings: for sighted readers on a wide drawing only. The title holds the publication's wording. */}
            <div className={`hidden @[39rem]:block`} aria-hidden="true" lang="en">
              {levels.map((level) => arc[level.id].map((full, i) => <span key={level.id + i} title={full} style={spot(level.id, [0, ...arcCuts[arc.id][level.id]][i], [...arcCuts[arc.id][level.id], 1][i])} className={`absolute -translate-x-1/2 -translate-y-1/2 text-center text-xs font-semibold leading-tight ${level.id === 'enhanced' ? 'text-surface' : 'text-ink'}`}>{arcShort[arc.id][level.id][i]}</span>))}
            </div>
            <dl className={`m-0 mt-8 grid gap-6 @[39rem]:sr-only`} lang="en">
              {levels.map((level) => <div key={level.id} className="border-t border-line pt-4">
                <dt className="font-semibold leading-snug">{level.label}</dt>
                <dd className="m-0 mt-1 text-sm leading-relaxed text-muted-foreground"><ul className="m-0 grid list-disc gap-1 pl-5">{arc[level.id].map((full) => <li key={full}>{full}</li>)}</ul></dd>
              </div>)}
            </dl>
          </>
          : <dl className={`m-0 mt-8 grid gap-6 @[39rem]:mt-0 @[39rem]:block`} lang="en">
            {levels.map((level) => <div key={level.id} className={`border-t border-line pt-4 @[39rem]:absolute @[39rem]:left-1/2 @[39rem]:-translate-x-1/2 @[39rem]:border-0 @[39rem]:p-0 @[39rem]:text-center ${level.id === 'enhanced' ? `@[39rem]:top-[11%] @[39rem]:w-[52%] @[39rem]:text-surface` : `@[39rem]:top-[45%] @[39rem]:w-[42%]`}`}>
              <dt className="font-semibold leading-snug">{level.label}</dt>
              <dd className={`m-0 mt-1 text-sm leading-relaxed text-muted-foreground ${level.id === 'enhanced' ? `@[39rem]:text-on-brand-muted` : ''}`}>{level.meaning}</dd>
            </div>)}
          </dl>}
      </div>
      {arc && <p className="mx-auto mb-0 mt-6 max-w-3xl text-sm text-muted-foreground">
        <strong className="font-semibold text-ink" lang="en">{t.arc(arc.id)}: {arc.name}.</strong> <span className={`hidden @[39rem]:inline`}>{t.primer.arcs.shortNote} </span>
        <SelectLink arc={arc.id} className="font-semibold text-primary underline">{t.primer.arcs.open(arc.id)}</SelectLink>
      </p>}
    </div>
  </div>;
}
