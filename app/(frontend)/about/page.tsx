import type { Metadata } from 'next';
import Link from 'next/link';
import { ApprovalSlot, PageHero, Shell, offers } from '../components';
import CoalitionValues from './CoalitionValues';
import GovernanceSection from './GovernanceSection';
export const metadata: Metadata = { title:'About SCeNe Coalition', description:'Why nine conservation NGOs formed SCeNe Coalition to help frontline organisations build credible nature-based solutions.' };

export default function About(){return <Shell><main>
  <PageHero title="Built in Southeast Asia for the people protecting it." intro="SCeNe Coalition brings nine conservation NGOs together to help frontline organisations turn field knowledge into nature-based projects with credible climate, biodiversity and community benefits." />
  <section className="section about-definition focus-ink"><div><h2>One coalition, connected across the region.</h2><p>Frontline organisations know their landscapes and communities. Funders need consistent evidence. SCeNe creates the shared tools, criteria and support that allow those two worlds to work together.</p></div><div className="video-wrap"><iframe src="https://www.youtube.com/embed/-96XAXnjkYo" title="SCeNe Coalition explainer video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" /><ApprovalSlot title="Video transcript" detail="Add the transcript once it is confirmed against the video source." /></div></section>
  <section className="reason"><div><h2>Why nine organisations chose to build together.</h2><p>A single organisation can carry local trust. A coalition can combine that trust with regional data, common integrity criteria, project development support and a visible pipeline for funders.</p></div><ApprovalSlot title="Coalition origin story" detail="The build brief calls for the fuller problem statement from the coalition presentation. Add the approved narrative here." /></section>
  <CoalitionValues />
  <section className="section compact-offers focus-ink"><h2>How we help.</h2>{offers.map(o=><Link key={o.slug} href={`/what-we-offer/${o.slug}`}><strong>{o.name}</strong><span>{o.outcome}</span><span aria-hidden="true">→</span></Link>)}</section>
  <section className="journey"><div><h2>A regional journey toward 2030.</h2><p>SCeNe launched in June 2023. The next milestones will show how the coalition has grown from shared intent to working tools, supported projects and measurable outcomes.</p></div><ol className="journey-path"><li>June 2023<br/><strong>Coalition launched</strong></li><li data-pending>Milestones<br/><strong>Awaiting confirmation</strong></li><li data-pending>2030<br/><strong>Regional vision</strong></li></ol><ApprovalSlot title="Journey milestones" detail="Confirm dated milestones, achievements and the 2030 vision statement." /></section>
  <GovernanceSection />
  <section className="mission-cta"><h2>Do you want to be part of our mission?</h2><Link className="button button-light" href="/contact">Get involved</Link></section>
  </main></Shell>}
