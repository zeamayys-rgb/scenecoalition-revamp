import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ApprovalSlot, PageHero, Shell, offers } from '../components';
import CoalitionValues from './CoalitionValues';
import GovernanceSection from './GovernanceSection';
export const metadata: Metadata = { title:'About SCeNe Coalition', description:'Why nine conservation NGOs formed SCeNe Coalition to help frontline organisations build credible nature-based solutions.' };

export default function About(){return <Shell><main>
  {/* TODO(design): the hero photo is from the NbS Criteria v1.0 PDF (printed p.13, behind the "Quality of baseline projection" arc), at the size it has there (2178 by 1542).
      Credit as printed in the publication. Confirm the right to use it here and replace it with the original file. */}
  <PageHero image="/images/about-hero.jpg" alt="Forested mountain slopes with patches of cleared hillside." credit="Image © Conservation International" title="Built in Southeast Asia for the people protecting it." intro="SCeNe Coalition brings nine conservation NGOs together to help frontline organisations turn field knowledge into nature-based projects with credible climate, biodiversity and community benefits." />
  <section className="section about-definition focus-ink"><div><h2>One coalition, connected across the region.</h2><p>Frontline organisations know their landscapes and communities. Funders need consistent evidence. SCeNe creates the shared tools, criteria and support that allow those two worlds to work together.</p></div><div className="video-wrap"><iframe src="https://www.youtube.com/embed/-96XAXnjkYo" title="SCeNe Coalition explainer video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" /><ApprovalSlot title="Video transcript" detail="Add the transcript once it is confirmed against the video source." /></div></section>
  <section className="reason"><div><h2>Why nine organisations chose to build together.</h2><p>A single organisation can carry local trust. A coalition can combine that trust with regional data, common integrity criteria, project development support and a visible pipeline for funders.</p></div><ApprovalSlot title="Coalition origin story" detail="The build brief calls for the fuller problem statement from the coalition presentation. Add the approved narrative here." /></section>
  <CoalitionValues />
  <section className="section compact-offers focus-ink"><h2>How we help.</h2>{offers.map(o=><Link key={o.slug} href={`/what-we-offer/${o.slug}`}><strong>{o.name}</strong><span>{o.outcome}</span><span aria-hidden="true">→</span></Link>)}</section>
  <section className="journey"><div><h2>A regional journey toward 2030.</h2><p>SCeNe launched in June 2023. The next milestones will show how the coalition has grown from shared intent to working tools, supported projects and measurable outcomes.</p></div><ol className="journey-path"><li>June 2023<br/><strong>Coalition launched</strong></li><li data-pending>Milestones<br/><strong>Awaiting confirmation</strong></li><li data-pending>2030<br/><strong>Regional vision</strong></li></ol><ApprovalSlot title="Journey milestones" detail="Confirm dated milestones, achievements and the 2030 vision statement." /></section>
  <GovernanceSection />
  {/* Closing card inside the page gutters (same treatment as the NbS Criteria closing card), not a full-width band.
      TODO(design): the photo is the NbS Criteria publication's cover image, taken from the PDF. Confirm the right to use it here and replace it with the original file. */}
  <section className="px-[var(--pad-x)] pb-[var(--section-y)]" aria-labelledby="mission-title">
    <div className="relative isolate flex min-h-80 flex-col justify-end gap-8 overflow-hidden rounded-card bg-forest p-8 text-surface md:flex-row md:items-end md:justify-between md:p-12">
      <Image src="/images/products/nbs-criteria-hero.jpg" alt="" fill sizes="100vw" className="-z-20 object-cover object-[50%_68%]" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest/95 via-forest/60 to-forest/25" aria-hidden="true" />
      <div>
        <h2 id="mission-title" className="m-0 max-w-[15ch]">Do you want to be part of our mission?</h2>
        <p className="mb-0 mt-6 text-xs text-on-dark-muted">Image © Annisa Nindyarini/WRI Indonesia</p>
      </div>
      <Link className="button button-light shrink-0 self-start md:self-end" href="/contact">Get involved</Link>
    </div>
  </section>
  </main></Shell>}
