import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ApprovalSlot, PageHero, Shell, offers } from '../components';
import { members } from '../CoalitionRail';
import ClosingCta from '../ClosingCta';
import CoalitionValues from './CoalitionValues';
import GovernanceSection from './GovernanceSection';
import LogoMotion from './LogoMotion';
import './about.css';
export const metadata: Metadata = { title:'About SCeNe Coalition', description:'Why nine conservation NGOs formed SCeNe Coalition to help frontline organisations build credible nature-based solutions.' };

// Supporters as listed on scenecoalition.org/about/scene ("With support from" and "Strategic advisor"), in that order.
// TODO(content): no logo file for Quant Edge Advancement Initiative yet, so it is set in type. Add the official logo as /images/funders/quant-edge.png.
const funders: { name: string; logo?: string }[] = [
  { name: 'Google.org', logo: '/images/funders/google.png' },
  { name: 'UBS Optimus Foundation', logo: '/images/funders/ubs.png' },
  { name: 'The Silent Foundation', logo: '/images/funders/tsf-1.png' },
  { name: 'Quant Edge Advancement Initiative' },
  { name: 'United Kingdom Mission to ASEAN', logo: '/images/funders/uk-mission-to-asean.png' },
  { name: 'UK International Development', logo: '/images/funders/ukid.png' },
];

// Hairline grid: each cell draws its right and bottom edge, so a short last row leaves no filler.
const logoGrid = 'm-0 grid list-none grid-cols-2 border-l border-t border-line p-0 sm:grid-cols-3';
const logoCell = 'relative border-b border-r border-line bg-surface';

export default function About(){return <Shell><main>
  {/* TODO(design): the hero photo is from the NbS Criteria v1.0 PDF (printed p.13, behind the "Quality of baseline projection" arc), at the size it has there (2178 by 1542).
      Credit as printed in the publication. Confirm the right to use it here and replace it with the original file. */}
  <PageHero image="/images/about-hero.jpg" alt="Forested mountain slopes with patches of cleared hillside." credit="Image © Conservation International" title="Built in Southeast Asia for the people protecting it." intro="SCeNe Coalition brings nine conservation NGOs together to help frontline organisations turn field knowledge into nature-based projects with credible climate, biodiversity and community benefits." />

  <section className="section focus-ink grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20" aria-labelledby="about-what">
    <div className="min-w-0">
      <h2 id="about-what" className="max-w-[14ch] [overflow-wrap:break-word]">One coalition, connected across the region.</h2>
      <p className="max-w-[52ch] text-lead text-muted-foreground">Frontline organisations know their landscapes and communities. Funders need consistent evidence. SCeNe creates the shared tools, criteria and support that allow those two worlds to work together.</p>
      <h3 className="mb-0 mt-12">Why nine organisations chose to build together.</h3>
      <p className="max-w-[52ch] text-muted-foreground">A single organisation can carry local trust. A coalition can combine that trust with regional data, common integrity criteria, project development support and a visible pipeline for funders. Together, the members work to speed up the implementation and financing of high-quality nature-based solutions across Southeast Asia.</p>
      <ApprovalSlot className="mt-8" title="Coalition origin story" detail="The build brief calls for the fuller problem statement from the coalition presentation. Add the approved narrative here." />
    </div>
    <div className="min-w-0 lg:pt-3">
      <iframe className="block aspect-video w-full rounded-card border-0 bg-forest" src="https://www.youtube.com/embed/-96XAXnjkYo" title="SCeNe Coalition explainer video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" />
      <ApprovalSlot className="mt-4" title="Video transcript" detail="Add the transcript once it is confirmed against the video source." />
    </div>
  </section>

  <section className="section focus-ink grid gap-10 bg-surface-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20" aria-labelledby="about-members">
    <div className="min-w-0">
      <h2 id="about-members" className="[overflow-wrap:break-word]">The coalition members.</h2>
      <p className="mb-0 max-w-[40ch] text-lead text-muted-foreground">Non-profit conservation organisations, each with an established presence in Southeast Asia.</p>
    </div>
    <ul className={logoGrid} aria-label="Coalition members">
      {members.map(member => <li key={member.name} className={logoCell}>
        <a href={member.url} target="_blank" rel="noreferrer" className="about-cell flex h-full flex-col items-center justify-between gap-4 px-4 py-6 text-center transition-colors duration-200 hover:bg-primary-tint hover:text-primary-deep motion-reduce:transition-none">
          <Image src={`/images/coalition/${member.logo}`} alt="" width={398} height={222} sizes="160px" className="h-16 w-auto max-w-full object-contain" />
          <span className="text-sm font-medium">{member.name}<span className="sr-only"> (opens in a new tab)</span></span>
        </a>
      </li>)}
    </ul>
  </section>

  <CoalitionValues />

  <section className="section focus-ink" aria-labelledby="about-help">
    <h2 id="about-help" className="mb-[var(--heading-gap)]">How we help.</h2>
    <ul className="m-0 list-none border-t border-line p-0">
      {offers.map(o=><li key={o.slug} className="border-b border-line">
        <Link href={`/what-we-offer/${o.slug}`} className="group grid items-center gap-2 py-5 transition-colors duration-200 hover:text-primary md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)_auto] md:gap-8 motion-reduce:transition-none">
          <span className="flex min-w-0 items-center gap-5"><LogoMotion slug={o.slug} /><strong className="font-display text-[length:clamp(1.75rem,2.6vw,2.5rem)] font-semibold leading-none">{o.name}</strong></span>
          <span className="text-lead text-muted-foreground">{o.outcome}</span>
          <ArrowRight aria-hidden="true" className="hidden size-6 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none md:block" />
        </Link>
      </li>)}
    </ul>
  </section>

  <section className="journey"><div><h2>A regional journey toward 2030.</h2><p>SCeNe launched in June 2023. The next milestones will show how the coalition has grown from shared intent to working tools, supported projects and measurable outcomes.</p></div><ol className="journey-path"><li>June 2023<br/><strong>Coalition launched</strong></li><li data-pending>Milestones<br/><strong>Awaiting confirmation</strong></li><li data-pending>2030<br/><strong>Regional vision</strong></li></ol><ApprovalSlot title="Journey milestones" detail="Confirm dated milestones, achievements and the 2030 vision statement." /></section>

  <GovernanceSection />

  <section className="section grid gap-10 bg-surface-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20" aria-labelledby="about-support">
    <h2 id="about-support" className="min-w-0 [overflow-wrap:break-word]">Partners behind the coalition.</h2>
    <div className="grid min-w-0 gap-10">
      <div>
        <h3 className="mb-4 mt-0 font-sans text-base font-semibold">With support from</h3>
        <ul className={logoGrid}>
          {funders.map(f => <li key={f.name} className={`h-28 ${logoCell}`}>
            {f.logo
              ? <Image src={f.logo} alt={f.name} fill sizes="(max-width: 640px) 50vw, 240px" className="object-contain p-6" />
              : <span className="flex h-full items-center justify-center p-4 text-center text-sm font-semibold">{f.name}</span>}
          </li>)}
        </ul>
      </div>
      <div>
        <h3 className="mb-4 mt-0 font-sans text-base font-semibold">Strategic advisor</h3>
        <ul className={logoGrid}>
          <li className={`h-28 ${logoCell}`}><Image src="/images/funders/bcg.png" alt="Boston Consulting Group" fill sizes="(max-width: 640px) 50vw, 240px" className="object-contain p-6" /></li>
        </ul>
      </div>
    </div>
  </section>

  {/* TODO(design): the photo is the NbS Criteria publication's cover image, taken from the PDF. Confirm the right to use it here and replace it with the original file. */}
  <ClosingCta id="mission-title" title="Do you want to be part of our mission?" image="/images/products/nbs-criteria-hero.jpg" position="50% 68%" credit="Image © Annisa Nindyarini/WRI Indonesia">
    <Link className="button button-light shrink-0 self-start md:self-end" href="/contact">Get involved</Link>
  </ClosingCta>
  </main></Shell>}
