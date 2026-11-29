'use client';

import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { arcs, levels } from '@/lib/nbs-criteria';
import type { ArcId, Selection } from '@/lib/nbs-criteria';
import { t } from './strings';

// The progression arc, drawn as the publication draws it: a half-circle, inner ring Minimum, outer ring Enhanced.
// Here it has six wedges, one per arc, and each band carries one dot per activity that this sub-criterion lists there,
// so the shape changes with the sub-criterion and shows where the detail is. Those are counts, not scores.
// The wedges are also the arc selector: a tablist with roving focus.

// The drawing's only geometry, in the SVG's own units. Angles run from 180° (left) to 0° (right).
const FAN = {
  width: 720, height: 400, cx: 360, cy: 350, // the half-circle's centre sits on its baseline
  hub: 62, hubText: 24, // hub radius, and how far above the baseline the code is printed
  bands: { minimum: [74, 168], enhanced: [174, 268] }, // inner and outer radius of each ring
  letter: 296, badge: 18, // where the arc letters sit, and the disc behind the selected one
  pip: 3.5, pipGap: 12, // one dot per activity
  off: { inset: 4, trim: 1.5, line: 18 }, // a wedge with no table: drawn slightly smaller, its two words on two lines
  labelDrop: 26, // ring labels, below the baseline
} as const;
const SWEEP = 180 / arcs.length;

const point = (radius: number, degrees: number) => `${(FAN.cx + radius * Math.cos((degrees * Math.PI) / 180)).toFixed(2)} ${(FAN.cy - radius * Math.sin((degrees * Math.PI) / 180)).toFixed(2)}`;
// A slice of a ring: from radius `from` to `to`, between two angles, drawn clockwise.
const slice = (from: number, to: number, start: number, end: number) => `M${point(to, start)}A${to} ${to} 0 0 1 ${point(to, end)}L${point(from, end)}A${from} ${from} 0 0 0 ${point(from, start)}Z`;
const [innerEdge] = FAN.bands.minimum;
const [, outerEdge] = FAN.bands.enhanced;

export default function Fan({ sel, onSelect }: { sel: Selection; onSelect: (arc: ArcId) => void }) {
  const [focused, setFocused] = useState<ArcId | null>(null); // the wedge with keyboard focus, for the focus ring
  const wedge = (id: ArcId) => { const i = arcs.findIndex((a) => a.id === id); return slice(innerEdge, outerEdge, 180 - i * SWEEP, 180 - (i + 1) * SWEEP); };

  return <svg className="nc-fan mx-auto block w-full max-w-180 max-md:hidden print:hidden" viewBox={`0 0 ${FAN.width} ${FAN.height}`} role="tablist" aria-label={t.explorer.arcs} aria-orientation="horizontal">
    {arcs.map((arc, i) => {
      const cell = sel.sub.arcs?.[arc.id];
      const selected = sel.arc === arc.id;
      const start = 180 - i * SWEEP, end = start - SWEEP, middle = start - SWEEP / 2;
      const [lx, ly] = point(FAN.letter, middle).split(' ');

      const onKeyDown = (event: KeyboardEvent) => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: arcs.length - 1 }[event.key];
        if (to !== undefined) { event.preventDefault(); document.getElementById(`nc-tab-${arcs[(to + arcs.length) % arcs.length].id}`)?.focus(); }
        else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (cell) onSelect(arc.id); }
      };

      return <g
        key={arc.id} id={`nc-tab-${arc.id}`} role="tab" tabIndex={selected ? 0 : -1}
        aria-selected={selected} aria-controls={selected ? 'nc-panel' : undefined} aria-disabled={cell ? undefined : true}
        aria-label={cell ? t.explorer.arcTab(arc.id, arc.name, cell.minimum.length, cell.enhanced.length) : t.explorer.arcTabOff(arc.id, arc.name)}
        className={`outline-none ${cell ? 'cursor-pointer' : 'cursor-not-allowed'}`}
        onClick={() => cell && onSelect(arc.id)} onKeyDown={onKeyDown}
        onFocus={(event) => setFocused(event.currentTarget.matches(':focus-visible') ? arc.id : null)} onBlur={() => setFocused(null)}
      >
        <title>{arc.name}</title>
        {cell
          ? levels.map((level) => {
            const [from, to] = FAN.bands[level.id];
            const count = cell[level.id].length;
            const ink = selected ? 'fill-forest' : 'fill-ink';
            const pipRadius = to - FAN.pipGap;
            const step = (FAN.pipGap / pipRadius) * (180 / Math.PI); // one dot every `pipGap` units along the band
            return <g key={level.id}>
              <path className={`stroke-surface stroke-4 ${selected ? 'fill-pillar' : 'fill-pillar-tint'}`} d={slice(from, to, start, end)} />
              <text className={`font-display text-3xl font-semibold ${ink}`} x={point((from + to) / 2, middle).split(' ')[0]} y={point((from + to) / 2, middle).split(' ')[1]} textAnchor="middle" dominantBaseline="central">{count}</text>
              {cell[level.id].map((activity, n) => { const [x, y] = point(pipRadius, middle + (n - (count - 1) / 2) * step).split(' '); return <circle key={activity} className={ink} cx={x} cy={y} r={FAN.pip} />; })}
            </g>;
          })
          // No table for this arc under this sub-criterion: neutral, dashed, named in text, not selectable.
          : <>
            <path className="nc-fan-off fill-surface-3 stroke-muted-foreground stroke-2" d={slice(innerEdge + FAN.off.inset, outerEdge - FAN.off.inset, start - FAN.off.trim, end + FAN.off.trim)} />
            <text className="fill-muted-foreground text-sm font-semibold" textAnchor="middle" dominantBaseline="central">
              {t.explorer.notCovered.split(' ').map((word, n, words) => <tspan key={word} x={point((innerEdge + outerEdge) / 2, middle).split(' ')[0]} y={Number(point((innerEdge + outerEdge) / 2, middle).split(' ')[1]) + (n - (words.length - 1) / 2) * FAN.off.line}>{word}</tspan>)}
            </text>
          </>}
        {/* The arc's letter. The selected one sits in an ink disc, so selection never rests on colour alone. */}
        {selected && <circle className="fill-ink" cx={lx} cy={ly} r={FAN.badge} />}
        <text className={`font-display text-2xl font-semibold ${selected ? 'fill-surface' : cell ? 'fill-ink' : 'fill-muted-foreground'}`} x={lx} y={ly} textAnchor="middle" dominantBaseline="central">{arc.id}</text>
      </g>;
    })}

    {/* Drawn last so no wedge covers them: the ring round the selected wedge, and a heavier one for keyboard focus. */}
    {sel.arc && <path className="pointer-events-none fill-none stroke-ink stroke-3" d={wedge(sel.arc)} />}
    {focused && <path className="pointer-events-none fill-none stroke-ink stroke-6" d={wedge(focused)} />}

    <g aria-hidden="true">
      <path className="fill-pillar" d={`M${FAN.cx - FAN.hub} ${FAN.cy}A${FAN.hub} ${FAN.hub} 0 0 1 ${FAN.cx + FAN.hub} ${FAN.cy}Z`} />
      <text className="fill-forest font-display text-3xl font-semibold" x={FAN.cx} y={FAN.cy - FAN.hubText} textAnchor="middle" dominantBaseline="central">{sel.sub.code}</text>
      {/* The ring labels, printed at both ends of each ring as in the publication. */}
      {levels.map((level) => { const [from, to] = FAN.bands[level.id]; return [-1, 1].map((side) => <text key={`${level.id}${side}`} className="fill-ink text-xs font-semibold uppercase tracking-widest" x={FAN.cx + (side * (from + to)) / 2} y={FAN.cy + FAN.labelDrop} textAnchor="middle">{level.label}</text>); })}
    </g>
  </svg>;
}
