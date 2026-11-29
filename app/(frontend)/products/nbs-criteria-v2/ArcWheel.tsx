'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { levels } from '@/lib/nbs-criteria';
import type { ArcId, Cell, LevelId } from '@/lib/nbs-criteria';
import { BAND, RINGS, halfRing, spot, wedge } from './ArcLevels';
import { t } from './strings';

// One table of the Criteria (sub-criterion × arc) as the half-circle: Minimum activities on the inner ring, Enhanced on the outer,
// one numbered wedge each, in the publication's order. The publication prints these as tables, not as a drawing, so the wedges are even.
// One activity is always open in the card under the drawing, starting with the first Minimum one, so the drawing never stands alone.
// Minimum is the emblem's light colour for the group (--pillar-art) with forest text. Enhanced carries white text, so it is the group's
// strong shade (--pillar-strong): the emblem's hue, darkened until white passes WCAG AA for small text (4.95, 4.68 and 4.88 to 1).
// `short` holds a short label per activity (activityShort.ts): on the wedge from a drawing width of 39rem, and as the card's title.
// `children`: the arc's name and summary, centred over the drawing (not over the card beside it).
export default function ArcWheel({ arc, cell, short, children }: { arc: ArcId; cell: Cell; short: Cell; children: ReactNode }) {
  const [open, setOpen] = useState<{ level: LevelId; i: number }>({ level: 'minimum', i: 0 });
  // The wedge under the pointer. The number sits over the wedge as a button, so the two share this, not CSS :hover.
  const [over, setOver] = useState<{ level: LevelId; i: number } | null>(null);
  const point = (level: LevelId, i: number) => ({ onMouseEnter: () => setOver({ level, i }), onMouseLeave: () => setOver(null) });
  const span = (at: { level: LevelId; i: number }) => wedge(at.level, at.i / cell[at.level].length, (at.i + 1) / cell[at.level].length);
  const chosen = levels.find((l) => l.id === open.level)!;
  // On a wide column the card sits beside the drawing, so both are in view at once; otherwise it sits under it.
  return <div className="@container"><div className="mx-auto max-w-4xl @[80rem]:flex @[80rem]:max-w-none @[80rem]:items-center @[80rem]:gap-8">
    <div className="@[80rem]:max-w-4xl @[80rem]:flex-1">
    <div className="text-center">{children}</div>
    <div className="@container relative">
      <svg className="block w-full" viewBox={`0 0 ${RINGS.width} ${RINGS.height}`} aria-hidden="true">
        {levels.map((level) => cell[level.id].map((_, i) => <path key={level.id + i} {...point(level.id, i)} onClick={() => setOpen({ level: level.id, i })} d={span({ level: level.id, i })} className={`cursor-pointer stroke-surface stroke-2 ${level.id === 'enhanced' ? 'fill-pillar-strong' : 'fill-pillar-art'}`} />))}
        {over && <path className="pointer-events-none fill-ink/15" d={span(over)} />}
        {/* The open wedge again, on top, with the ink outline its card has: open is never colour alone. */}
        <path className="pointer-events-none fill-none stroke-ink stroke-4" d={span(open)} />
        <path className="fill-surface" d={halfRing(0, RINGS.hub)} />
        <text className="fill-ink font-display text-6xl font-semibold" x={RINGS.cx} y={RINGS.cy - 16} textAnchor="middle">{arc}</text>
        {levels.map((level) => [-1, 1].map((side) => <text key={level.id + side} className="fill-muted-foreground text-sm font-semibold" x={RINGS.cx + (side * (BAND[level.id][0] + BAND[level.id][1])) / 2} y={RINGS.cy + 18} textAnchor="middle">{level.label}</text>))}
      </svg>
      {levels.map((level) => cell[level.id].map((_, i, all) => <button key={level.id + i} type="button" aria-pressed={open.level === level.id && open.i === i} aria-label={`${t.explorer.wheelPlace(level.label, i + 1, all.length)}: ${short[level.id][i]}`} {...point(level.id, i)} onClick={() => setOpen({ level: level.id, i })} style={spot(level.id, i / all.length, (i + 1) / all.length)} className={`absolute flex min-h-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center rounded-control border-0 bg-transparent p-0 ${level.id === 'enhanced' ? 'text-surface' : 'text-forest'}`}>
        <span className="font-display text-2xl font-semibold leading-none @[56rem]:text-3xl">{i + 1}</span>
        <span className="mt-1 hidden text-xs font-semibold leading-tight @[39rem]:line-clamp-3 @[56rem]:text-sm">{short[level.id][i]}</span>
      </button>))}
    </div>
    </div>

    {/* The open activity. The card takes the ink outline of its wedge, and drops in again each time the choice changes. */}
    <div className="mt-6 @[80rem]:mt-0 @[80rem]:w-96 @[80rem]:flex-none" aria-live="polite">
      <div key={open.level + open.i} className="nc-card-in flex items-start gap-5 rounded-card border-2 border-ink bg-surface p-5">
        <span className={`flex size-11 flex-none items-center justify-center rounded-control font-display text-3xl font-semibold leading-none ${open.level === 'enhanced' ? 'bg-pillar-strong text-surface' : 'bg-pillar-art text-forest'}`} aria-hidden="true">{open.i + 1}</span>
        <div>
          <p className="m-0 text-sm text-muted-foreground">{t.explorer.wheelPlace(chosen.label, open.i + 1, cell[open.level].length)}</p>
          <p className="mb-0 mt-1 font-semibold">{short[open.level][open.i]}</p>
          <p className="mb-0 mt-1 leading-relaxed" lang="en">{cell[open.level][open.i]}</p>
        </div>
      </div>
    </div>
  </div></div>;
}
