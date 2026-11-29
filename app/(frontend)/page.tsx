import Link from 'next/link';
import Image from 'next/image';
import { hrefOf, hubHref, latestItems, taxonomies } from '@/lib/hub';
import { AudienceFork, Shell, offers } from './components';
import { Card } from './knowledge-hub/views';
import CoalitionRail from './CoalitionRail';
import ImpactCounters from './ImpactCounters';
import HeroHome from './HeroHome';
import HeroProjectRadar from './HeroProjectRadar';
import CountUpNumber from './CountUpNumber';

const regionalFacts = [['15%', "of the world's tropical forests"],['35%', "of the world's coral reefs"],['650m', 'people living alongside and depending on nature'],['~97%', 'of tropical peatland carbon sinks']];
const testimonials = [
  { quote: 'NbS Tool would really enhance the ability of indigenous people to plan their land management. With the right facilitation and support, the NbS Tool would be very empowering.', name: 'Jayson Ibanez, PhD', role: 'Director for Research and Conservation, Philippine Eagle Foundation (PEF) · Philippines', image: '/images/testimonials/jayson.png' },
  { quote: "NbS Tool is able to improve IP groups' Ancestral Domains Sustainable Development and Protection Plan (ADSPP) by providing more data, ensuring secure data protection.", name: 'Jimbae Lucino', role: 'Project Manager, Philippine Eagle Foundation (PEF) · Philippines', image: '/images/testimonials/jimbae.jpg' },
  { quote: 'NbS Tool could support our diverse needs like generating documents for social forestry or management plans by measuring areas and potential carbon sequestration.', name: 'Adiosyafri', role: 'Director for Research and Campaign, Hutan Kita Institute (HaKI) · Indonesia', image: '/images/testimonials/adios.jpg' },
  { quote: 'NbS Tool will help processing and collecting data, so it would be better documented for related stakeholders who will manage sustainable social forestry after the permit.', name: 'Dedi Permana', role: 'Executive Director, Hutan Kita Institute (HaKI) · Indonesia', image: '/images/testimonials/dedi.jpg' },
] as const;
const funderLogos = [
  { src: '/images/funders/uk-mission-to-asean.png', alt: 'United Kingdom Mission to ASEAN' },
  { src: '/images/funders/ukid.png', alt: 'UK International Development' },
  { src: '/images/funders/google.png', alt: 'Google.org' },
  { src: '/images/funders/tsf-1.png', alt: 'The Silent Foundation' },
  { src: '/images/funders/ubs.png', alt: 'UBS Optimus Foundation' },
  { src: '/images/funders/bcg.png', alt: 'Boston Consulting Group' },
] as const;
const impactFigures = [
  { target: 2310, label: 'Registered users on NbS Tool' },
  { target: 521, label: 'Projects supported' },
  { target: 95, label: 'Frontline organisations benefitted' },
  { target: 11, label: 'Countries' },
  { target: 9422953, label: 'Hectares assessed', format: 'hectares' },
] as const;

export const revalidate = 300; // same as hub item pages; publishing also refreshes it (lib/revalidate.ts)

export default async function Home() {
  const [tx, latest] = await Promise.all([taxonomies(), latestItems()]);
  return <Shell><main>
    <HeroHome />
    <CoalitionRail />
    <AudienceFork />
    <section className="section impact-preview"><div className="section-heading"><h2>Proof will live here, not promises.</h2><p>A snapshot of registered users, supported projects, frontline organisations, countries and landscapes represented across the coalition.</p></div><ImpactCounters figures={impactFigures} /></section>
    <section className="gap-section"><HeroProjectRadar /><div className="gap-intro"><h2>Southeast Asia holds an outsized share of the world’s nature and carbon.</h2><p>The people closest to it are already doing the work. The gap is access to the data, documentation and standards that climate finance requires.</p></div><div className="facts">{regionalFacts.map(([n,t],i)=><article key={n}><strong><CountUpNumber value={n} index={i} /></strong><p>{t}</p></article>)}</div><p className="finance-gap">Demand for carbon credits is expected to exceed supply by 635Mt by 2030, representing an estimated $8 to $32 billion funding opportunity.</p></section>
    <section className="section offers"><div className="section-heading"><h2>Four ways to close the gap.</h2><p>Give frontline organisations the data. Define the bar. Help design the project. Put it in front of funders.</p></div><div className="offer-list">{offers.map((o,i)=><Link key={o.slug} href={`/what-we-offer/${o.slug}`}><span className="offer-index">{String(i+1).padStart(2,'0')}</span><div><h3>{o.outcome}</h3><p><span>{o.name} · For {o.audience}</span>{' '}<span className="offer-detail">{o.detail}</span></p></div><span className="arrow" aria-hidden="true">↗</span></Link>)}</div></section>
    {/* Latest from the Knowledge Hub: same cards as the hub directory. Hidden while the hub is empty. */}
    {latest.length > 0 && <section className="section story-section">
      <div className="section-heading"><h2>Fresh from the Knowledge Hub.</h2><p>Publications, field stories, events and technical resources from across the coalition, newest first.</p><Link className="text-link" href="/knowledge-hub">Browse the Knowledge Hub</Link></div>
      <div className="grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">{latest.map((item) => <Card key={item.id} item={item} href={hrefOf(item, tx)} tagHref={(t) => hubHref('/knowledge-hub', {}, { topic: t.slug })} />)}</div>
    </section>}
    <section className="voices"><div className="section-heading"><h2>What partners say.</h2><p>Field leaders on how the NbS Tool strengthens planning, documentation and land management.</p></div><div className="voice-row">{testimonials.map(testimonial=><article key={testimonial.name}><div className="testimonial-image"><Image src={testimonial.image} alt={`${testimonial.name}, ${testimonial.role}`} fill sizes="(max-width: 600px) 82vw, (max-width: 900px) 360px, 25vw" /></div><blockquote>“{testimonial.quote}”</blockquote><strong>{testimonial.name}</strong><span>{testimonial.role}</span></article>)}</div></section>
    <section className="supporters"><div className="supporters-copy"><h2>Backed by regional and global partners.</h2><p>Six funders and BCG serve as the coalition’s credibility layer.</p></div><ul className="supporter-logos" aria-label="Funding and advisory partners">{funderLogos.map((logo, index)=><li key={logo.src}><Image src={logo.src} alt={logo.alt} fill sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 18vw" style={{objectFit:'contain'}} className="supporter-logo" priority={index < 3} /></li>)}</ul></section>
    <AudienceFork closing />
  </main></Shell>;
}
