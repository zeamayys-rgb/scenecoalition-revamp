import { statSync } from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import Image from 'next/image';
import { BadgeCheck, ChartNoAxesCombined, Download, LandPlot } from 'lucide-react';
import { audiences, counts, criteriaOf, meta, page, pillars } from '@/lib/nbs-criteria';
import type { PillarId } from '@/lib/nbs-criteria';
import { CRITERIA_PDF, products } from '@/lib/products';
import { Shell } from '../../components';
import ArcLevels from './ArcLevels';
import Explorer, { SelectLink } from './Explorer';
import { t } from './strings';

// Title and description as the other pages set them. TODO(design): the social image is the site's default; a Criteria image would be new artwork.
// A second version of /products/nbs-criteria, kept beside it for review. It is not in the sitemap or the navigation and asks not to be indexed.
// The main page is the other folder; the two share lib/nbs-criteria.json, lib/products.ts and globals.css, and nothing else.
export const metadata: Metadata = { title: `${meta.shortName} (v2 preview) | SCeNe Coalition`, description: page.what.lead, robots: { index: false, follow: false } };

// Read from the file itself, at build. If the PDF is missing the build stops here, so a download link never ships pointing at nothing.
const pdfMegabytes = Math.round(statSync(path.join(process.cwd(), 'public', CRITERIA_PDF)).size / 1e6);
const tip = products.find((p) => p.slug === 'criteria')!.action!.tip;

// One picture per audience, by what each does with the Criteria: a plot of land for those who run projects on it, a rising chart for
// those who buy and invest, a badge for those who set and certify standards. Keyed by the audience ids in lib/nbs-criteria.json.
const AUDIENCE_ICON: Record<string, typeof LandPlot> = { implementers: LandPlot, buyers: ChartNoAxesCombined, standards: BadgeCheck };
const downloadIcon = <Download className="mr-2 size-4" aria-hidden="true" />;
// TODO(design): traced from the page image in the PDF, which holds the overview graphic only as a picture. Replace with the designer's vector file when there is one.
// TODO(design): the publication's cover photo, taken from the PDF at the size it has there (1164 by 1246). Confirm the right to use it on the
// site with its owner, and replace it with the original file.
const HERO_PHOTO = '/images/products/nbs-criteria-hero.jpg';
// TODO(design): from the PDF at the size it has there (970 by 1200). Confirm the right to use it on the site, and replace it with the original file.
const CLOSING_PHOTO = '/images/products/nbs-criteria-closing.jpg';
const OVERVIEW_ART = '/images/products/nbs-criteria-overview.svg';

// The three circles, laid out as in the publication's "Overview of the Criterion" graphic. Units are the SVG's own; this is its only geometry.
// Each centre is one radius from the other two, so every circle passes through the other two centres.
const VENN = { width: 860, height: 900, r: 300, disc: 128 }; // disc: the white one in the middle. It must stay above 0.423 × r to hide where the circles swap.
const TURN: Record<PillarId, number> = { people: 0, nature: 120, climate: 240 }; // where each circle sits round the middle, in degrees
type Point = { x: number; y: number };
const polar = (from: Point, degrees: number, distance: number): Point => ({ x: from.x + distance * Math.cos((degrees * Math.PI) / 180), y: from.y - distance * Math.sin((degrees * Math.PI) / 180) });
const xy = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const reach = VENN.r / Math.sqrt(3); // from the middle to each centre
const middle = { x: VENN.r + reach / 2, y: VENN.height / 2 };
const centre = (turn: number) => polar(middle, turn, reach);
// The publication interlocks the circles: People lies over Nature, Nature over Climate, Climate over People.
// So each circle is drawn a second time without the part its neighbour covers. The line between the two arcs runs under the white disc.
const uncovered = (turn: number) => {
  const own = centre(turn), over = centre(turn - 120), start = xy(polar(own, turn - 90, VENN.r));
  return `M${start}A${VENN.r} ${VENN.r} 0 1 0 ${xy(polar(own, turn + 180, VENN.r))}L${xy(polar(over, turn + 60, VENN.r))}A${VENN.r} ${VENN.r} 0 0 1 ${start}Z`;
};
// The word that curves round each number, as the publication prints it: an arc from 8 o'clock to 2 o'clock, in the badge's own units.
const BADGE = { box: 86, r: 29 };
const badgeArc = `M${xy(polar({ x: BADGE.box / 2, y: BADGE.box / 2 }, 205, BADGE.r))}A${BADGE.r} ${BADGE.r} 0 0 1 ${xy(polar({ x: BADGE.box / 2, y: BADGE.box / 2 }, 35, BADGE.r))}`;
// Where each group's text sits on its circle, and each criterion's indent and width. Placed by eye so every line stays inside
// the visible part of its circle: change VENN or the type sizes and these need placing again.
const PLACE: Record<PillarId, string> = { nature: '@6xl:left-23 @6xl:top-38', people: '@6xl:left-108 @6xl:top-53', climate: '@6xl:left-16 @6xl:top-158' };
const ROW: Record<number, string> = { 1: '@6xl:-ml-14 @6xl:w-64', 2: '@6xl:ml-16 @6xl:w-72', 3: '@6xl:ml-37 @6xl:w-62', 4: '@6xl:ml-49 @6xl:w-52', 5: '@6xl:ml-5 @6xl:w-116', 6: '@6xl:ml-16 @6xl:w-91' };

// "How it works": the criteria, the arcs and the two levels, each in one glance, before the explorer asks for a choice.
function Primer() {
  const partHeading = 'm-0 font-display text-3xl font-semibold';
  const partIntro = 'mb-8 mt-3 max-w-3xl text-muted-foreground';
  return <section aria-labelledby="how-title" className="section bg-surface-2">
    <div className="max-w-3xl">
      <h2 id="how-title">{page.how.heading}</h2>
      <p className="mb-0 mt-6 text-lead text-muted-foreground">{page.how.lead}</p>
    </div>

    {/* The criteria: the PDF's "Overview of the Criterion" graphic, rebuilt. Three interlocked circles on wide screens, three cards below that.
        On the circles the text is white and each number is its group's colour, as printed. The fills are the base colours, where white is
        under AA (the owner's choice, see DECISIONS.md). On hover or focus a criterion title gets a highlight in the group's deep shade,
        which sweeps from its first word to its last. The cards keep forest numbers and an underline on hover. */}
    <div className="mt-[var(--heading-gap)] @container">
      <h3 className={partHeading}>{t.primer.criteria.heading}</h3>
      <p className={partIntro}>{page.how.points?.[0]} {page.how.points?.[1]} {t.primer.criteria.hint}</p>
      <div className="relative @6xl:mx-auto @6xl:h-225 @6xl:w-215">
        <svg className="absolute inset-0 hidden size-full @6xl:block" viewBox={`0 0 ${VENN.width} ${VENN.height}`} aria-hidden="true">
          {pillars.map((pillar) => <circle key={pillar.id} data-pillar={pillar.id} className="fill-pillar" cx={centre(TURN[pillar.id]).x.toFixed(1)} cy={centre(TURN[pillar.id]).y.toFixed(1)} r={VENN.r} />)}
          {pillars.map((pillar) => <path key={pillar.id} data-pillar={pillar.id} className="fill-pillar" d={uncovered(TURN[pillar.id])} />)}
          <circle className="fill-surface" cx={middle.x.toFixed(1)} cy={middle.y} r={VENN.disc} />
          {/* The publication's artwork, drawn on this same grid: the three faint marks and the emblem in the middle. */}
          <image href={OVERVIEW_ART} width={VENN.width} height={VENN.height} />
        </svg>
        <ul className="m-0 grid list-none gap-4 p-0 @3xl:grid-cols-3 @6xl:block" lang="en">
          {pillars.map((pillar) => <li key={pillar.id} data-pillar={pillar.id} className={`rounded-card border border-t-4 border-line border-t-pillar bg-surface p-6 @6xl:absolute @6xl:border-0 @6xl:bg-transparent @6xl:p-0 @6xl:text-surface ${PLACE[pillar.id]}`}>
            <h4 className="m-0 font-display text-2xl font-semibold @6xl:text-4xl">{pillar.heading}</h4>
            <ul className="m-0 mt-4 grid list-none gap-3 p-0 @6xl:mt-6 @6xl:gap-4">
              {criteriaOf(pillar).map((c) => <li key={c.id} className={ROW[c.id]}>
                <SelectLink criterion={c.id} className="group flex items-start gap-3 rounded-control @6xl:-m-3 @6xl:items-center @6xl:p-3">
                  <span className="relative flex size-9 flex-none items-center justify-center rounded-full bg-pillar font-display text-xl font-semibold leading-none text-forest @6xl:size-11 @6xl:bg-surface @6xl:text-3xl @6xl:text-pillar-deep" aria-hidden="true">
                    {c.id}
                    <svg className="absolute -inset-4 hidden overflow-visible @6xl:block" viewBox={`0 0 ${BADGE.box} ${BADGE.box}`}>
                      <path id={`nc-badge-${c.id}`} className="fill-none" d={badgeArc} />
                      <text className="fill-surface font-sans text-xs font-semibold uppercase tracking-widest" textAnchor="middle"><textPath href={`#nc-badge-${c.id}`} startOffset="50%">{t.explorer.criterion}</textPath></text>
                    </svg>
                  </span>
                  <span className="text-sm leading-snug group-hover:underline @6xl:group-hover:no-underline"><span className="sr-only">{t.criterion(c.id)}: </span><span className="from-pillar-deep to-pillar-deep bg-no-repeat @6xl:-mx-1 @6xl:rounded-sm @6xl:bg-linear-to-r @6xl:bg-size-[0%_100%] @6xl:px-1 @6xl:py-0.5 @6xl:transition-[background-size] @6xl:duration-500 @6xl:ease-in @6xl:group-hover:bg-size-[100%_100%] @6xl:group-focus-visible:bg-size-[100%_100%]">{c.title}</span></span>
                </SelectLink>
              </li>)}
            </ul>
          </li>)}
        </ul>
      </div>
    </div>

    {/* The progression arcs beside the two levels: client code, because choosing an arc redraws the half-circle. */}
    <ArcLevels heading={partHeading} intro={partIntro} introText={page.how.points?.[2] ?? ''} />

  </section>;
}

// The page answers four questions in order: What, Why, How, Who. Sections on a light surface take the ink focus ring.
export default function NbsCriteria() {
  return <Shell><main className="nc-page">
    {/* The hero photo is the publication's cover image, credited as the publication credits it. It fills the right of the hero from 1024px
        and the whole hero below that, under a forest wash strong enough to keep every line of text above AA. */}
    <section id="what" aria-labelledby="what-title" className="relative isolate overflow-hidden bg-forest px-[var(--pad-x)] py-[var(--section-y)] text-on-dark">
      <Image src={HERO_PHOTO} alt="" fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="-z-20 object-cover lg:left-auto! lg:w-3/5!" />
      <div className="absolute inset-0 -z-10 bg-forest/85 lg:bg-transparent lg:bg-linear-to-r lg:from-forest lg:from-40% lg:to-forest/70" aria-hidden="true" />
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
      <p className="absolute bottom-3 right-[var(--pad-x)] m-0 text-xs text-on-dark-muted">{t.heroCredit}</p>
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
        {audiences.map((a) => { const Icon = AUDIENCE_ICON[a.id]; return <li key={a.id} className="bg-surface p-8">
          {Icon && <Icon className="mb-6 size-10 text-primary" strokeWidth={1.5} aria-hidden="true" />}
          <h3 className="mb-4 mt-0">{a.label}</h3>
          <p className="m-0 text-sm leading-relaxed text-muted-foreground">{a.who}</p>
          <p className="mb-0 mt-5 border-t border-line pt-5 text-sm leading-relaxed">{a.use}</p>
        </li>; })}
      </ul>
    </section>

    {/* Closing bento: tiles on the page surface, not the shared full-width .offer-cta band. */}
    <section aria-labelledby="closing-title" className="section grid gap-4 md:grid-cols-3 md:grid-rows-2">
      {/* The photo opens the publication's Criteria chapter (printed p.44). A forest wash, darkest at the foot where the text sits, keeps it readable. */}
      <div className="relative isolate flex min-h-64 flex-col justify-end overflow-hidden rounded-card bg-forest p-8 text-surface md:col-span-2 md:row-span-2 md:p-12">
        <Image src={CLOSING_PHOTO} alt="" fill sizes="(min-width: 768px) 66vw, 100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest/95 via-forest/60 to-forest/25" aria-hidden="true" />
        <h2 id="closing-title" className="m-0 max-w-[15ch]">{t.closing.heading}</h2>
        <p className="mb-0 mt-4 max-w-xl text-on-dark-muted">{tip}.</p>
        <p className="mb-0 mt-6 text-xs text-on-dark-muted">{t.closing.credit}</p>
      </div>
      <div className="flex flex-col items-start justify-between gap-6 rounded-card bg-forest p-8">
        <span className="text-sm text-on-dark-muted">{t.fileNote(pdfMegabytes)}</span>
        <a className="button button-light" href={CRITERIA_PDF} download>{downloadIcon}{t.downloadPdf}</a>
      </div>
      <p className="m-0 flex items-end gap-6 rounded-card bg-primary-tint p-8 text-sm text-primary-deep">
        {([[counts.criteria, t.strip.criteria], [counts.arcs, t.strip.arcs], [counts.levels, t.strip.levels]] as const).map(([n, label]) =>
          <span key={label}><strong className="block font-display text-4xl font-semibold leading-none">{n}</strong>{label}</span>)}
      </p>
    </section>
  </main></Shell>;
}
