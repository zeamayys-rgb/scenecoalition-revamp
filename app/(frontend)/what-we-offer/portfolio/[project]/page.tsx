import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ClosingCta from '../../../ClosingCta';
import { PageHero, Shell } from '../../../components';
import '../../[slug]/offer.css';
import '../portfolio.css';
import { ProjectCards, projects } from '../projects';

// One project's profile. Every project uses this layout; the content is its entry in ../projects.tsx.
type Props = { params: Promise<{ project: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(p => ({ project: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project } = await params;
  const p = projects.find(x => x.slug === project);
  return p ? { title: `${p.name} | NbS Portfolio | SCeNe Coalition`, description: p.intro } : {};
}

const pillars = [['climate', 'Climate'], ['nature', 'Nature'], ['people', 'People']] as const;

export default async function ProjectPage({ params }: Props) {
  const { project } = await params;
  const p = projects.find(x => x.slug === project);
  if (!p) notFound();
  const place = p.name.split(',')[0];
  const facts = [['Frontline organisation', p.org], ['Project stage', p.stage], ['Approach', p.approach]];

  return <Shell><main>
    <PageHero
      title={p.name}
      intro={p.intro}
      image={p.hero.src}
      alt={p.hero.alt}
      credit={p.hero.credit ?? p.credit}
      action={<div className="flex flex-wrap gap-3"><Link className="button button-spring whitespace-nowrap" href="/what-we-offer/portfolio#projects">All projects</Link><Link className="button button-light whitespace-nowrap" href="/contact">Get in touch</Link></div>}
    />

    <section className="section grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20" aria-labelledby="profile-title">
      <div className="min-w-0">
        <h2 id="profile-title" className="[overflow-wrap:break-word]">Project profile.</h2>
        <dl className="mt-10 border-t border-line">
          {facts.map(([term, value]) => <div key={term} className="border-b border-line py-5">
            <dt className="text-sm text-muted-foreground">{term}</dt>
            <dd className="m-0 mt-1 font-semibold">{value}</dd>
          </div>)}
        </dl>
      </div>
      <div className="portfolio-prose min-w-0 max-w-[62ch] text-lead">
        <h3 className="mt-0">About the frontline organisation</h3>
        {p.about.map(t => <p key={t}>{t}</p>)}
        <h3 className="mt-12">Project aims</h3>
        {p.aims.map((block, i) => typeof block === 'string'
          ? <p key={i}>{block}</p>
          : <ul key={i}>{block.map(item => <li key={item}>{item}</li>)}</ul>)}
      </div>
    </section>

    <figure className="relative m-0 aspect-[16/7] min-h-[320px] w-full overflow-hidden bg-forest">
      <Image src={p.wide.src} alt={p.wide.alt} fill sizes="100vw" className="object-cover" />
      <figcaption className="absolute bottom-4 right-[var(--pad-x)] m-0 rounded-control bg-forest px-2 py-1 text-xs text-on-dark">{p.wide.credit ?? p.credit}</figcaption>
    </figure>

    <section className="section" aria-labelledby="benefits-title">
      <div className="section-heading"><h2 id="benefits-title">Three benefits, assessed together.</h2><p>Feasibility is underway for all three.</p></div>
      <div className="grid gap-8 lg:grid-cols-3 lg:gap-10">
        {pillars.map(([key, name]) => <article key={key} data-pillar={key} className="benefit min-w-0 pt-6">
          <h3 className="m-0">{name}</h3>
          <p className="mb-0 mt-2 text-sm font-semibold">Feasibility underway</p>
          {p.benefits[key].map(t => <p key={t} className="mb-0 text-muted-foreground">{t}</p>)}
        </article>)}
      </div>
    </section>

    <section className="grid lg:grid-cols-2" aria-label={`${place} in photographs`}>
      {p.pair.map(photo => <figure key={photo.src} className="relative m-0 aspect-[3/2] min-w-0 overflow-hidden bg-forest">
        <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 1023px) 100vw, 50vw" className="object-cover" />
        <figcaption className="absolute bottom-4 left-[var(--gutter)] m-0 rounded-control bg-forest px-2 py-1 text-xs text-on-dark">{photo.credit ?? p.credit}</figcaption>
      </figure>)}
    </section>

    {p.voice && <section className="section bg-forest text-on-dark" aria-labelledby="voice-title">
      <h2 id="voice-title" className="max-w-[16ch]">From the frontline organisation.</h2>
      <figure className="m-0 mt-[var(--heading-gap)] max-w-[70ch]">
        <blockquote className="voice-quote m-0 text-lead">{p.voice.text.map(t => <p key={t}>{t}</p>)}</blockquote>
        {p.voice.by && <figcaption className="mt-8 font-semibold text-spring">{p.voice.by}</figcaption>}
      </figure>
    </section>}

    {p.sources && <section className="section focus-ink" aria-labelledby="sources-title">
      <h2 id="sources-title">Additional sources.</h2>
      <ul className="m-0 mt-[var(--heading-gap)] max-w-[80ch] list-none border-t border-line p-0">
        {p.sources.map(s => <li key={s.href} className="border-b border-line py-5"><a className="source-link" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}
      </ul>
    </section>}

    <section className="section focus-ink bg-surface-2" aria-labelledby="more-title">
      <div className="section-heading"><h2 id="more-title">More projects in the portfolio.</h2></div>
      <ProjectCards items={projects.filter(x => x !== p)} sizes="(max-width: 899px) 100vw, 33vw" />
    </section>

    <ClosingCta id="project-cta" title="Want to talk about this project?" image={p.hero.src} credit={p.hero.credit ?? p.credit}><Link className="button button-light shrink-0 self-start whitespace-nowrap md:self-end" href="/contact">Get in touch</Link></ClosingCta>
  </main></Shell>;
}
