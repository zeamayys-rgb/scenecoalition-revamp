import { statSync } from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { Download } from 'lucide-react';
import { arcs, audiences, counts, criteriaOf, levels, meta, page, pillars } from '@/lib/nbs-criteria';
import { CRITERIA_PDF, products } from '@/lib/products';
import { Shell } from '../../components';
import Explorer, { SelectLink } from './Explorer';
import { t } from './strings';

// Title and description as the other pages set them. TODO(design): the social image is the site's default; a Criteria image would be new artwork.
export const metadata: Metadata = { title: `${meta.shortName} | SCeNe Coalition`, description: page.what.lead };

// Read from the file itself, at build. If the PDF is missing the build stops here, so a download link never ships pointing at nothing.
const pdfMegabytes = Math.round(statSync(path.join(process.cwd(), 'public', CRITERIA_PDF)).size / 1e6);
const tip = products.find((p) => p.slug === 'criteria')!.action!.tip;

const downloadIcon = <Download className="mr-2 size-4" aria-hidden="true" />;

// The small half-circle in the primer: hub, inner ring, outer ring. Units are the SVG's own; this is its only geometry.
const RINGS = { width: 320, height: 168, cx: 160, cy: 160, hub: 36, inner: 94, outer: 152 };
const halfRing = (from: number, to: number) => `M${RINGS.cx - to} ${RINGS.cy}A${to} ${to} 0 0 1 ${RINGS.cx + to} ${RINGS.cy}L${RINGS.cx + from} ${RINGS.cy}A${from} ${from} 0 0 0 ${RINGS.cx - from} ${RINGS.cy}Z`;

// "How it works": the criteria, the arcs and the two levels, each in one glance, before the explorer asks for a choice.
function Primer() {
  const [minimum, enhanced] = levels;
  const partHeading = 'm-0 font-display text-3xl font-semibold';
  const partIntro = 'mb-8 mt-3 max-w-3xl text-muted-foreground';
  return <section aria-labelledby="how-title" className="section bg-surface-2">
    <div className="max-w-3xl">
      <h2 id="how-title">{page.how.heading}</h2>
      <p className="mb-0 mt-6 text-lead text-muted-foreground">{page.how.lead}</p>
    </div>

    {/* The criteria: the PDF's "Overview of the Criterion" graphic, rebuilt. Three overlapping circles on wide screens, three cards below that.
        Text sits on the tint, never on the base colour; the base colour is the ring and the number discs. */}
    <div className="mt-[var(--heading-gap)] @container">
      <h3 className={partHeading}>{t.primer.criteria.heading}</h3>
      <p className={partIntro}>{page.how.points?.[0]} {page.how.points?.[1]} {t.primer.criteria.hint}</p>
      <ul className="m-0 grid list-none gap-4 p-0 @3xl:grid-cols-3 @6xl:-mx-8 @6xl:max-w-7xl @6xl:gap-0" lang="en">
        {pillars.map((pillar) => <li key={pillar.id} data-pillar={pillar.id} className="rounded-card border border-t-4 border-line border-t-pillar bg-surface p-6 @6xl:-mx-5 @6xl:flex @6xl:aspect-square @6xl:flex-col @6xl:justify-center @6xl:rounded-full @6xl:border-4 @6xl:border-pillar @6xl:bg-pillar-tint @6xl:px-16 @6xl:py-0 @6xl:mix-blend-multiply">
          <h4 className="m-0 font-display text-2xl font-semibold">{pillar.heading}</h4>
          <ul className="m-0 mt-4 grid list-none gap-3 p-0">
            {criteriaOf(pillar).map((c) => <li key={c.id}>
              <SelectLink criterion={c.id} className="group flex items-start gap-3 rounded-control">
                <span className="flex size-9 flex-none items-center justify-center rounded-full bg-pillar font-display text-xl font-semibold leading-none text-forest" aria-hidden="true">{c.id}</span>
                <span className="text-sm leading-snug group-hover:underline"><span className="sr-only">{t.criterion(c.id)}: </span>{c.title}</span>
              </SelectLink>
            </li>)}
          </ul>
        </li>)}
      </ul>
    </div>

    {/* The progression arcs. An arc is known by its letter and name; arcs carry no colour of their own. */}
    <div className="mt-20">
      <h3 className={partHeading}>{t.primer.arcs.heading}</h3>
      <p className={partIntro}>{page.how.points?.[2]} {t.primer.arcs.hint}</p>
      <ol className="m-0 grid list-none gap-x-10 border-b border-line p-0 md:grid-cols-2 xl:grid-cols-3" lang="en">
        {arcs.map((arc) => <li key={arc.id} className="border-t border-line">
          <SelectLink arc={arc.id} className="group flex h-full items-start gap-4 py-5">
            <span className="w-8 flex-none font-display text-4xl font-semibold leading-none text-primary" aria-hidden="true">{arc.id}</span>
            <span>
              <strong className="block font-semibold group-hover:underline"><span className="sr-only">{t.arc(arc.id)}: </span>{arc.name}</strong>
              <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{arc.summary}</span>
            </span>
          </SelectLink>
        </li>)}
      </ol>
    </div>

    {/* The two levels, with the half-circle the explorer uses: inner ring Minimum, outer ring Enhanced. */}
    <div className="mt-20">
      <h3 className={partHeading}>{t.primer.levels.heading}</h3>
      <div className="mt-8 grid items-center gap-x-16 gap-y-8 md:grid-cols-[auto_1fr]">
        <svg className="w-full max-w-xs" viewBox={`0 0 ${RINGS.width} ${RINGS.height}`} role="img" aria-label={t.primer.levels.diagram}>
          <path className="fill-primary" d={halfRing(RINGS.inner, RINGS.outer)} />
          <path className="fill-primary-tint stroke-surface stroke-2" d={halfRing(RINGS.hub, RINGS.inner)} />
          <text className="fill-surface text-sm font-semibold" x={RINGS.cx} y={RINGS.cy - (RINGS.inner + RINGS.outer) / 2} textAnchor="middle" dominantBaseline="central">{enhanced.label}</text>
          <text className="fill-ink text-sm font-semibold" x={RINGS.cx} y={RINGS.cy - (RINGS.hub + RINGS.inner) / 2} textAnchor="middle" dominantBaseline="central">{minimum.label}</text>
        </svg>
        <dl className="m-0 grid max-w-2xl gap-6" lang="en">
          {levels.map((level) => <div key={level.id} className="border-t border-line pt-4">
            <dt className="font-display text-2xl font-semibold">{level.label}</dt>
            <dd className="m-0 mt-1 text-muted-foreground">{level.meaning}</dd>
          </div>)}
        </dl>
      </div>
    </div>

    <p className="mb-0 mt-20 font-display text-3xl font-semibold">{t.primer.handover}</p>
  </section>;
}

// The page answers four questions in order: What, Why, How, Who. Sections on a light surface take the ink focus ring.
export default function NbsCriteria() {
  return <Shell><main className="nc-page">
    {/* TODO(design): no hero image. The publication's photographs are credited to member organisations, so none is used here. */}
    <section id="what" aria-labelledby="what-title" className="bg-forest px-[var(--pad-x)] py-[var(--section-y)] text-on-dark">
      <p className="m-0 max-w-3xl text-sm font-semibold text-spring">{meta.title} · {t.version(meta.version)}</p>
      <h1 id="what-title" className="mb-6 mt-4 font-display text-h1 font-semibold leading-none tracking-tight text-surface">{page.what.heading}</h1>
      <p className="m-0 max-w-3xl text-lg leading-relaxed md:text-xl">{page.what.lead}</p>
      <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-3">
        <a className="button button-spring" href="#explorer">{t.explore}</a>
        <a className="button button-light" href={CRITERIA_PDF} download>{downloadIcon}{t.downloadPdf}</a>
        <span className="text-sm text-on-dark-muted">{t.fileNote(pdfMegabytes)}</span>
      </div>
      <ul className="m-0 mt-16 grid list-none gap-x-10 p-0 md:grid-cols-3">
        {page.what.points?.map((point) => <li key={point} className="border-t border-spring/25 py-5 text-sm leading-relaxed text-on-dark-muted">{point}</li>)}
      </ul>
      <p className="m-0 mt-6 text-sm text-on-dark-muted">
        <strong className="font-semibold text-surface">{counts.criteria}</strong> {t.strip.criteria}
        <span className="mx-3" aria-hidden="true">·</span>
        <strong className="font-semibold text-surface">{counts.arcs}</strong> {t.strip.arcs}
        <span className="mx-3" aria-hidden="true">·</span>
        <strong className="font-semibold text-surface">{counts.levels}</strong> {t.strip.levels}
      </p>
    </section>

    <section id="why" aria-labelledby="why-title" className="section focus-ink grid gap-x-20 gap-y-10 lg:grid-cols-2">
      <div>
        <h2 id="why-title">{page.why.heading}</h2>
        <p className="mb-0 mt-6 max-w-xl text-lead text-muted-foreground">{page.why.lead}</p>
      </div>
      <ul className="m-0 list-none border-t border-line p-0">
        {page.why.points?.map((point) => <li key={point} className="border-b border-line py-5 leading-relaxed">{point}</li>)}
      </ul>
    </section>

    <div id="how" className="focus-ink">
      <Primer />
      <Explorer />
    </div>

    <section id="who" aria-labelledby="who-title" className="section focus-ink bg-surface-2">
      <div className="mb-[var(--heading-gap)] max-w-3xl">
        <h2 id="who-title">{page.who.heading}</h2>
        <p className="mb-0 mt-6 text-lead text-muted-foreground">{page.who.lead}</p>
      </div>
      <ul className="m-0 grid list-none gap-px border border-line bg-line p-0 md:grid-cols-3" lang="en">
        {audiences.map((a) => <li key={a.id} className="bg-surface p-8">
          <h3 className="mb-4 mt-0">{a.label}</h3>
          <p className="m-0 text-sm leading-relaxed text-muted-foreground">{a.who}</p>
          <p className="mb-0 mt-5 border-t border-line pt-5 text-sm leading-relaxed">{a.use}</p>
        </li>)}
      </ul>
    </section>

    <section aria-labelledby="closing-title" className="offer-cta max-md:flex-col max-md:items-start">
      <div><h2 id="closing-title">{t.closing.heading}</h2><p className="mb-0">{tip}.</p></div>
      <div className="flex flex-none flex-col items-start gap-3 md:items-end">
        <a className="button button-light" href={CRITERIA_PDF} download>{downloadIcon}{t.downloadPdf}</a>
        <span className="text-sm text-on-brand-muted">{t.fileNote(pdfMegabytes)}</span>
      </div>
    </section>
  </main></Shell>;
}
