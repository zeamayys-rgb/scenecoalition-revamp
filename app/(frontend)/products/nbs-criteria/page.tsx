import { statSync } from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { Download } from 'lucide-react';
import { audiences, counts, meta, page } from '@/lib/nbs-criteria';
import { CRITERIA_PDF, products } from '@/lib/products';
import { Shell } from '../../components';
import { t } from './strings';

export const metadata: Metadata = { title: `${meta.shortName} | SCeNe Coalition`, description: page.what.lead };

// Read from the file itself, at build. If the PDF is missing the build stops here, so a download link never ships pointing at nothing.
const pdfMegabytes = Math.round(statSync(path.join(process.cwd(), 'public', CRITERIA_PDF)).size / 1e6);
const tip = products.find((p) => p.slug === 'criteria')!.action!.tip;

const downloadIcon = <Download className="mr-2 size-4" aria-hidden="true" />;

// The page answers four questions in order: What, Why, How, Who. Sections on a light surface take the ink focus ring.
export default function NbsCriteria() {
  return <Shell><main>
    <section id="what" className="bg-forest px-[var(--pad-x)] py-[var(--section-y)] text-on-dark">
      <p className="m-0 max-w-3xl text-sm font-semibold text-spring">{meta.title} · {t.version(meta.version)}</p>
      <h1 className="mb-6 mt-4 font-display text-h1 font-semibold leading-none tracking-tight text-surface">{page.what.heading}</h1>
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

    <section id="why" className="section focus-ink grid gap-x-20 gap-y-10 lg:grid-cols-2">
      <div>
        <h2>{page.why.heading}</h2>
        <p className="mb-0 mt-6 max-w-xl text-lead text-muted-foreground">{page.why.lead}</p>
      </div>
      <ul className="m-0 list-none border-t border-line p-0">
        {page.why.points?.map((point) => <li key={point} className="border-b border-line py-5 leading-relaxed">{point}</li>)}
      </ul>
    </section>

    {/* How: the primer and the explorer go here. */}
    <div id="how" className="focus-ink"><div id="explorer" /></div>

    <section id="who" className="section focus-ink bg-surface-2">
      <div className="mb-[var(--heading-gap)] max-w-3xl">
        <h2>{page.who.heading}</h2>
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

    <section className="offer-cta max-md:flex-col max-md:items-start">
      <div><h2>{t.closing.heading}</h2><p className="mb-0">{tip}.</p></div>
      <div className="flex flex-none flex-col items-start gap-3 md:items-end">
        <a className="button button-light" href={CRITERIA_PDF} download>{downloadIcon}{t.downloadPdf}</a>
        <span className="text-sm text-on-brand-muted">{t.fileNote(pdfMegabytes)}</span>
      </div>
    </section>
  </main></Shell>;
}
