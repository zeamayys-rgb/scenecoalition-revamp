import Link from 'next/link';
import Image from 'next/image';
import { ApprovalSlot, AudienceFork, Shell, offers } from './components';
import CoalitionRail from './CoalitionRail';
import ImpactCounters from './ImpactCounters';
import HeroHome from './HeroHome';
import HeroProjectRadar from './HeroProjectRadar';
import CountUpNumber from './CountUpNumber';

const regionalFacts = [['15%', "of the world's tropical forests"],['35%', "of the world's coral reefs"],['650m', 'people living alongside and depending on nature'],['~97%', 'of tropical peatland carbon sinks']];
// Stage words restate the section's own sentence: the data, the bar, the project, the funders.
const offerStage: Record<string,string> = { tool: 'The data', criteria: 'The bar', incubator: 'The project', portfolio: 'The funders' };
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
  { src: '/images/funders/qai.png', alt: 'Quantedge Advancement Initiative' },
  { src: '/images/funders/bcg.png', alt: 'Boston Consulting Group' },
] as const;
const impactFigures = [
  { target: 2310, label: 'Registered users on NbS Tool' },
  { target: 521, label: 'Projects scoped' },
  { target: 95, label: 'Registered frontline organisations' },
  { target: 11, label: 'Across all ASEAN Member States' },
  { target: 9422953, label: 'Hectares assessed', format: 'hectares' },
] as const;

export default function Home() {
  return <Shell><main>
    <HeroHome />
    <CoalitionRail />
    <AudienceFork />
    <section className="section impact-preview"><div className="section-heading"><h2>Proof lives here, not promises.</h2><p>A snapshot of registered users, scoped projects, registered frontline organisations, countries and landscapes represented across the coalition.</p></div><ImpactCounters figures={impactFigures} /></section>
    <section className="gap-section"><HeroProjectRadar /><div className="gap-intro"><h2>Southeast Asia holds a considerable share of the world’s nature and carbon.</h2><p>The people closest to it are already doing the work. The gap is access to the data, documentation and standards that climate finance requires.</p></div><div className="facts">{regionalFacts.map(([n,t],i)=><article key={n}><strong><CountUpNumber value={n} index={i} /></strong><p>{t}</p></article>)}</div><p className="finance-gap">Demand for carbon credits is expected to exceed supply by 635Mt by 2030, representing an estimated $8 to $32 billion funding opportunity.</p></section>
    <section className="section offers"><div className="section-heading"><h2>Four ways to close the gap.</h2><p>Give frontline organisations the data. Define the bar. Help design the project. Put it in front of funders.</p></div><div className="offer-list">{offers.map((o,i)=><Link key={o.slug} href={`/what-we-offer/${o.slug}`}><span className="offer-node" aria-hidden="true">{i+1}</span><span className="offer-stage">{offerStage[o.slug]}</span><h3>{o.outcome}</h3><p className="offer-for"><strong>{o.name}</strong>For {o.audience[0].toLowerCase()+o.audience.slice(1)}</p><p className="offer-detail">{o.detail}</p><span className="offer-go">Explore {o.name}<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5" /></svg></span></Link>)}</div></section>
    <section className="section story-section"><div className="section-heading"><h2>The work needs a name, a place and a human voice.</h2><p>The homepage field story will show one frontline organisation at documentary scale. Until a story and usage-cleared photography are approved, this remains an honest editorial slot.</p><Link className="text-link" href="/knowledge-hub">See the Knowledge Hub</Link></div><ApprovalSlot title="Featured field story and photography" detail="Provide a written story plus 4 to 6 attributable images from one project, including location, organisation and people pictured." /></section>
    <section className="voices"><div className="section-heading"><h2>What partners say.</h2><p>Field leaders on how the NbS Tool strengthens planning, documentation and land management.</p></div><div className="voice-row">{testimonials.map(testimonial=><article key={testimonial.name}><div className="testimonial-image"><Image src={testimonial.image} alt={`${testimonial.name}, ${testimonial.role}`} fill sizes="(max-width: 600px) 82vw, (max-width: 900px) 360px, 25vw" /></div><blockquote>“{testimonial.quote}”</blockquote><strong>{testimonial.name}</strong><span>{testimonial.role}</span></article>)}</div></section>
    <section className="supporters"><div className="supporters-copy"><h2>Backed by regional and global partners.</h2><p>Six funders and BCG serve as the coalition’s knowledge partners and strategic advisors.</p></div><ul className="supporter-logos" aria-label="Funding and advisory partners">{funderLogos.map((logo, index)=><li key={logo.src}><Image src={logo.src} alt={logo.alt} fill sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 18vw" style={{objectFit:'contain'}} className="supporter-logo" priority={index < 3} /></li>)}</ul></section>
    <AudienceFork closing />
  </main></Shell>;
}
