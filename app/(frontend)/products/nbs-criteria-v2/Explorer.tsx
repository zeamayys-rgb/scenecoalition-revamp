'use client';

import { Fragment, Suspense, useState } from 'react';
import type { ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, ChevronDown, ExternalLink } from 'lucide-react';
import { arcs, criteriaOf, levels, parseSelection, pillars, select, toQuery } from '@/lib/nbs-criteria';
import type { ArcId, Cell, Criterion, LevelId, Pillar, Selection } from '@/lib/nbs-criteria';
import ArcWheel from './ArcWheel';
import { activityShort } from './activityShort';
import { t } from './strings';

// The explorer shows one cell of the Criteria at a time: sub-criterion × arc × level → a list of activities.
// The URL is its only state (?c=1A&arc=A): links can be shared, Back works, and nothing is fetched when a filter changes.

const EN = { lang: 'en' } as const; // Criteria text is English in every language of the site
const DEFAULT = parseSelection();
const go = (next: Selection) => window.history.pushState(null, '', toQuery(next));

// A link from the primer into the explorer. It puts the selection in the URL, then moves the view and the keyboard
// focus to the explorer. Without JavaScript it is a plain link to the same view.
export function SelectLink({ criterion, arc, className, children }: { criterion?: number; arc?: ArcId; className?: string; children: ReactNode }) {
  return <a
    className={className}
    href={`${toQuery(parseSelection(criterion ? String(criterion) : null, arc))}#explorer`}
    onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // new tab or window: leave it to the browser
      event.preventDefault();
      const now = new URLSearchParams(window.location.search);
      // An arc link keeps the sub-criterion the visitor is on, unless that one has no table for the arc.
      const kept = parseSelection(criterion ? String(criterion) : now.get('c'), arc ?? now.get('arc'));
      go(arc && kept.arc !== arc ? parseSelection(null, arc) : kept);
      const explorer = document.getElementById('explorer');
      explorer?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      explorer?.focus({ preventScroll: true });
    }}
  >{children}</a>;
}

// The default view (1.A, Arc A) is the fallback, so it is in the page's HTML and shows before, or without, JavaScript.
export default function Explorer() {
  return <Suspense fallback={<View sel={DEFAULT} />}><FromUrl /></Suspense>;
}

function FromUrl() {
  const params = useSearchParams();
  return <View live sel={parseSelection(params.get('c'), params.get('arc'))} />;
}

const legend = 'mb-2 block p-0 text-xs font-semibold text-muted-foreground';
// One option of a filter: a real radio button, drawn as a button. Selected is shown by an ink ring and the group's tint, not by colour alone.
const option = 'flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-line bg-surface px-3 py-2 text-sm font-semibold transition-colors duration-150 hover:border-ink has-checked:border-ink has-checked:bg-pillar-tint has-checked:ring-1 has-checked:ring-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink';
// One arc in the picker: a row under a hairline, as in the primer's arc list. Chosen is a thick ink rule and bold, not a filled box;
// an arc this sub-criterion has no table for is disabled and says so.
const arcButton = 'group relative flex min-h-14 w-full cursor-pointer items-baseline gap-2 rounded-none border-0 border-t-3 border-line bg-transparent px-0 py-3 text-left text-sm text-muted-foreground hover:text-ink aria-pressed:border-ink aria-pressed:font-semibold aria-pressed:text-ink aria-disabled:cursor-help aria-disabled:hover:text-muted-foreground';
// Why an arc is not covered: the publication's note, under that arc, on hover or focus of that arc.
const arcWhy = 'pointer-events-none invisible absolute left-0 top-full z-10 mt-1 w-80 rounded-control bg-ink p-3 text-xs font-normal leading-relaxed text-surface opacity-0 transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100';
const disc = 'flex size-9 flex-none items-center justify-center rounded-full bg-pillar font-display text-xl font-semibold leading-none text-forest';

// `live` is false for the copy in the page's HTML. While the page loads, both copies can be in the document at once,
// and the browser allows one open <details> and one checked radio per named group. So the two copies use different names.
function View({ sel, live = false }: { sel: Selection; live?: boolean }) {
  const group = live ? 'nc' : 'nc-static';
  const { pillar, criterion, sub, arc } = sel;
  const cell = arc ? sub.arcs?.[arc] : undefined;
  const trail = [pillar.label, t.criterion(criterion.id), ...(sub.arcs ? [sub.code] : []), ...(arc ? [t.arc(arc)] : [])];

  return <section id="explorer" tabIndex={-1} aria-labelledby="explorer-title" data-pillar={pillar.id} className="bg-surface pb-[var(--section-y)] pt-[var(--section-y)] outline-none">
    <h2 id="explorer-title" className="px-[var(--pad-x)]">{t.explorer.heading}</h2>

    {/* Where you are, always in view. It is also the live region: a screen reader hears the new place after each change. */}
    <p className="nc-trail mb-0 mt-8 flex min-h-11 items-center border-y border-line bg-surface px-[var(--pad-x)] py-2 text-sm font-semibold" aria-live="polite" aria-atomic="true">
      <span className="sr-only">{t.explorer.trail}: </span>
      {trail.map((place, i) => <Fragment key={place}>{i > 0 && <><span className="sr-only">, </span><span className="mx-2 text-muted-foreground" aria-hidden="true">›</span></>}{place}</Fragment>)}
    </p>
    <noscript><p className="mb-0 mt-4 px-[var(--pad-x)] text-sm text-muted-foreground">{t.explorer.noScript}</p></noscript>

    <div className="px-[var(--pad-x)] pt-8 xl:flex xl:items-start xl:gap-12">
      <Filters sel={sel} group={group} />

      {/* Everything takes the full column. The lists in the disclosures split into two columns on wide screens so their lines stay readable. */}
      <div className="min-w-0 flex-1 max-xl:mt-10">
        {sub.arcs
          ? <>
            <h3 className="m-0 font-display text-2xl font-semibold leading-snug">
              <span className="mb-3 flex w-fit items-center rounded-control bg-pillar px-3 py-1 text-3xl leading-none text-forest">{sub.code}</span>
              <span {...EN}>{sub.statement}</span>
            </h3>
            {sub.description && <Description key={sub.code} text={sub.description} />}

            {/* From 768px: six buttons pick the arc, and the half-circle under them shows that arc's activities for this sub-criterion. */}
            <div className="mt-10 max-md:hidden print:hidden">
              {/* One row. An arc is its letter and its short name here; the full name is the heading under the row, and each button's label. */}
              <div role="group" aria-label={t.explorer.arcs} className="grid grid-cols-6 gap-x-4">
                {arcs.map((a) => {
                  // An arc with no table stays reachable by keyboard and touch (aria-disabled, not disabled), so its tooltip can say why.
                  const off = !sub.arcs?.[a.id], why = off && pillar.arcNote ? `${group}-why-${a.id}` : undefined;
                  return <button key={a.id} type="button" aria-disabled={off || undefined} aria-pressed={arc === a.id} aria-describedby={why} title={off ? undefined : a.name} onClick={() => { if (!off) go(select(sub, a.id)); }} className={arcButton}>
                    <span className="w-5 flex-none font-display text-2xl font-semibold leading-none" aria-hidden="true">{a.id}</span>
                    <span><span className="block leading-snug" {...EN}><span className="sr-only">{t.arc(a.id)}: {a.name}</span><span aria-hidden="true">{a.short}</span></span>{off && <span className="block text-xs font-normal">{t.explorer.notCovered}</span>}</span>
                    {why && <span role="tooltip" id={why} className={arcWhy} {...EN}>{pillar.arcNote}</span>}
                  </button>;
                })}
              </div>
              {arc && cell && <div id="nc-panel" className="mt-10">
                <ArcWheel key={sub.code + arc} arc={arc} cell={cell} short={activityShort[sub.code][arc]!}>
                  <h4 className="m-0 text-xl font-semibold" {...EN}><span className="sr-only">{t.arc(arc)}: </span>{arcs.find((a) => a.id === arc)?.name}</h4>
                  <p className="mx-auto mb-8 mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground" {...EN}>{arcs.find((a) => a.id === arc)?.summary}</p>
                </ArcWheel>
              </div>}
            </div>
            {/* The same note for the rows below, which the block above hides on small screens. */}
            {pillar.arcNote && arcs.some((a) => !sub.arcs?.[a.id]) && <p className="mb-0 mt-6 text-sm leading-relaxed text-muted-foreground md:hidden" {...EN}>{pillar.arcNote}</p>}

            {/* Under 768px, and in print: six rows that open in place, one at a time, with the activities as two lists. */}
            <div className="mt-8 border-t border-line md:hidden print:block">
              {arcs.map((a) => {
                const cell = sub.arcs?.[a.id];
                if (!cell) return <h4 key={a.id} className="m-0 flex items-center gap-4 border-b border-line py-4 font-normal text-muted-foreground">
                  <span className="w-8 flex-none font-display text-3xl font-semibold leading-none" aria-hidden="true">{a.id}</span>
                  <span><strong className="block font-semibold" {...EN}><span className="sr-only">{t.arc(a.id)}: </span>{a.name}</strong><span className="text-sm">{t.explorer.notCovered}</span></span>
                </h4>;
                return <details key={a.id} name={`${group}-arc`} open={arc === a.id} className="group border-b border-line" onToggle={(event) => {
                  if (!event.currentTarget.open || arc === a.id) return;
                  go(select(sub, a.id));
                  // The row that just closed above can pull this one off the top of the screen. Bring its heading back into view.
                  event.currentTarget.querySelector('summary')?.scrollIntoView({ block: 'nearest' });
                }}>
                  <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <h4 className="m-0 flex items-center gap-4 py-4 font-normal">
                      <span className="w-8 flex-none font-display text-3xl font-semibold leading-none" aria-hidden="true">{a.id}</span>
                      <span className="flex-1"><strong className="block font-semibold" {...EN}><span className="sr-only">{t.arc(a.id)}: </span>{a.name}</strong><span className="text-sm text-muted-foreground">{t.explorer.counts(cell.minimum.length, cell.enhanced.length)}</span></span>
                      <ChevronDown className="size-5 flex-none transition-transform duration-200 group-open:rotate-180 print:hidden" aria-hidden="true" />
                    </h4>
                  </summary>
                  <div className="pb-8 pt-2"><Levels cell={cell} /></div>
                </details>;
              })}
            </div>
          </>
          : <NoTables criterion={criterion} />}

        <Disclosures pillar={pillar} />
      </div>
    </div>
  </section>;
}

// The cascade: group → criterion → sub-criterion. Each control asks one question and offers at most three options.
// A level with a single option is shown as plain text, not as a control. Changing a level resets the ones below it
// to their first option and keeps the arc when the new sub-criterion has a table for it.
function Filters({ sel, group }: { sel: Selection; group: string }) {
  const options = criteriaOf(sel.pillar);
  const subs = sel.criterion.subCriteria;
  const pick = (p: Pillar) => go(select(criteriaOf(p)[0].subCriteria[0], sel.arc));
  return <div className="nc-side grid flex-none gap-6 xl:w-88">
    <p className="m-0 whitespace-pre-line font-display text-3xl font-semibold">{t.primer.handover}</p>
    <fieldset className="m-0 min-w-0 border-0 p-0">
      {/* The legend names the group for assistive technology; the same words are shown beside the emblem, above the chosen group. */}
      <legend className="sr-only">{t.explorer.group}</legend>
      {/* The group filter is the coalition's emblem beside three radio buttons. A drop is grey until it is pointed at or chosen; the chosen
          one also gets an outline in its group's deep shade, and its radio button shows as selected, so colour is never the only cue.
          A drop's tooltip is the group's overview. Only the drop's own shape takes the pointer (globals.css, .nc-drop). */}
      <div className="flex items-center gap-4">
        {/* The drops are a second way to press the three radio buttons beside them. A drop is not a label of its own, so its
            tooltip text does not become part of the radio button's name; the radio button points to it as its description. */}
        <div className="relative size-44 flex-none">
          {pillars.map((p) => <div key={p.id} data-pillar={p.id} data-on={p === sel.pillar || undefined} className="nc-drop" onClick={() => pick(p)}>
            <svg viewBox="0 0 420 420" aria-hidden="true"><use href={`/images/products/nbs-criteria-overview.svg#${p.id}`} /></svg>
            <span role="tooltip" id={`${group}-tip-${p.id}`} className="nc-drop-tip" {...EN}><strong className="block">{p.label}</strong>{p.overview}</span>
          </div>)}
        </div>
        <div className="grid flex-1 gap-2">
          <span className={`${legend} mb-0`} aria-hidden="true">{t.explorer.group}</span>
          {pillars.map((p) => <label key={p.id} data-pillar={p.id} className={option}>
            <input className="sr-only" type="radio" name={`${group}-group`} aria-describedby={`${group}-tip-${p.id}`} checked={p === sel.pillar} onChange={() => pick(p)} />
            <span className="size-3 flex-none rounded-full bg-pillar" aria-hidden="true" />{p.label}
          </label>)}
        </div>
      </div>
    </fieldset>

    {options.length > 1
      ? <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className={legend}>{t.explorer.criterion}</legend>
        <div className="grid gap-2">
          {options.map((c) => <label key={c.id} className={`${option} items-start gap-3 py-3`}>
            <input className="sr-only" type="radio" name={`${group}-criterion`} checked={c === sel.criterion} onChange={() => go(select(c.subCriteria[0], sel.arc))} />
            <span className={disc} aria-hidden="true">{c.id}</span>
            <span className="font-normal leading-snug" {...EN}><span className="sr-only">{t.criterion(c.id)}: </span>{c.title}</span>
          </label>)}
        </div>
      </fieldset>
      : <div>
        <span className={legend}>{t.explorer.criterion}</span>
        <p className="m-0 flex items-start gap-3 text-sm leading-snug"><span className={disc} aria-hidden="true">{sel.criterion.id}</span><span {...EN}><span className="sr-only">{t.criterion(sel.criterion.id)}: </span>{sel.criterion.title}</span></p>
      </div>}

    {sel.sub.arcs && (subs.length > 1
      ? <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className={legend}>{t.explorer.sub}</legend>
        <div className="flex flex-wrap gap-2">
          {subs.map((s) => <label key={s.code} className={`${option} min-w-16 justify-center`}>
            <input className="sr-only" type="radio" name={`${group}-sub`} checked={s === sel.sub} onChange={() => go(select(s, sel.arc))} />{s.code}
          </label>)}
        </div>
      </fieldset>
      : <div>
        <span className={legend}>{t.explorer.sub}</span>
        <p className="m-0 text-sm font-semibold">{sel.sub.code}</p>
      </div>)}
  </div>;
}

// A sub-criterion's description, clamped to three lines until asked for.
function Description({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return <div className="mt-4">
    <p className={`m-0 leading-relaxed text-muted-foreground print:line-clamp-none ${open ? '' : 'line-clamp-3'}`} {...EN}>{text}</p>
    <button type="button" className="mt-2 cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-primary underline-offset-4 hover:underline print:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? t.explorer.readLess : t.explorer.readMore}</button>
  </div>;
}

// One arc of one sub-criterion: the two lists of activities, verbatim. Side by side on wide screens, with an arrow for
// the direction of progress. On narrow screens a two-option switch shows one list at a time; print shows both.
function Levels({ cell }: { cell: Cell }) {
  const [shown, setShown] = useState<LevelId>('minimum');
  return <>
    <div className="mb-4 grid grid-cols-2 gap-2 md:hidden print:hidden" role="group" aria-label={t.explorer.level}>
      {levels.map((level) => <button key={level.id} type="button" aria-pressed={shown === level.id} onClick={() => setShown(level.id)} className="min-h-11 cursor-pointer rounded-control border border-line bg-surface px-3 text-sm font-semibold aria-pressed:border-ink aria-pressed:bg-pillar-tint aria-pressed:ring-1 aria-pressed:ring-ink">{level.label} ({cell[level.id].length})</button>)}
    </div>
    <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] print:grid-cols-1">
      {levels.map((level, i) => <Fragment key={level.id}>
        {i > 0 && <ArrowRight className="mt-6 size-5 text-muted-foreground max-md:hidden print:hidden" aria-hidden="true" />}
        <div className={`rounded-card border p-6 ${i > 0 ? 'border-pillar bg-pillar-tint' : 'border-line bg-surface'} ${shown === level.id ? '' : 'max-md:hidden print:block'}`}>
          <h5 className="m-0 text-sm font-semibold" {...EN}>{level.pdfLabel}</h5>
          <p className="mb-4 mt-1 text-xs">{t.explorer.activities(cell[level.id].length)}</p>
          <ul className="m-0 grid list-disc gap-3 pl-5 text-sm leading-relaxed wrap-break-word" {...EN}>
            {cell[level.id].map((activity) => <li key={activity}>{activity}</li>)}
          </ul>
        </div>
      </Fragment>)}
    </div>
  </>;
}

// Criterion 5 has no arc tables: its sub-criteria are statements only, and the publication points to the ICVCM for detail.
function NoTables({ criterion }: { criterion: Criterion }) {
  return <>
    <h3 className="m-0 font-display text-2xl font-semibold leading-snug">
      <span className="mb-3 flex w-fit items-center rounded-control bg-pillar px-3 py-1 text-3xl leading-none text-forest">{t.criterion(criterion.id)}</span>
      <span {...EN}>{criterion.title}</span>
    </h3>
    <p className="mb-0 mt-4 leading-relaxed text-muted-foreground" {...EN}>{criterion.intro}</p>

    <h4 className="mb-0 mt-10 text-sm font-semibold">{t.explorer.noTables.subs}</h4>
    <ul className="m-0 mt-3 list-none border-t border-line p-0" {...EN}>
      {criterion.subCriteria.map((s) => <li key={s.code} className="flex gap-4 border-b border-line py-3 leading-relaxed"><strong className="w-10 flex-none font-semibold">{s.code}</strong><span>{s.statement}</span></li>)}
    </ul>

    <p className="mb-0 mt-8 rounded-card border border-pillar bg-pillar-tint p-6 leading-relaxed" {...EN}>{criterion.noTableNote}</p>

    <h4 className="mb-0 mt-10 text-sm font-semibold">{t.explorer.noTables.related}</h4>
    <ul className="m-0 mt-3 list-none border-t border-line p-0" {...EN}>
      {criterion.relatedArcs?.map((related) => <li key={related.arc} className="flex gap-4 border-b border-line py-4">
        <span className="w-8 flex-none font-display text-3xl font-semibold leading-none" aria-hidden="true">{related.arc}</span>
        <span><strong className="block font-semibold"><span className="sr-only">{t.arc(related.arc)}: </span>{arcs.find((a) => a.id === related.arc)?.name}</strong><span className="mt-1 block text-sm leading-relaxed">{related.text}</span></span>
      </li>)}
    </ul>

    <a className="button button-secondary mt-8" href="https://icvcm.org" target="_blank" rel="noopener noreferrer">{t.explorer.noTables.link} ({t.explorer.noTables.newTab})<ExternalLink className="ml-2 size-4" aria-hidden="true" /></a>
  </>;
}

// Conditions and measures that belong to the whole group, closed until asked for. A group with none shows nothing.
function Disclosures({ pillar }: { pillar: Pillar }) {
  const lists = [[t.explorer.safeguards(pillar.safeguards.length), pillar.safeguards], [t.explorer.indicators(pillar.exampleIndicators.length), pillar.exampleIndicators]] as const;
  return <div className="mt-10 border-t border-line">
    {lists.map(([title, items]) => items.length > 0 && <details key={title} className="group border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">{title}<ChevronDown className="size-5 flex-none transition-transform duration-200 group-open:rotate-180 print:hidden" aria-hidden="true" /></summary>
      <ul className="m-0 list-disc gap-x-16 pb-3 pl-5 text-sm leading-relaxed wrap-break-word 2xl:columns-2" {...EN}>
        {items.map((item) => <li key={item} className="mb-3 break-inside-avoid">{item}</li>)}
      </ul>
    </details>)}
  </div>;
}
