import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero, Shell } from '../components';
import KnowledgeHubContent from './KnowledgeHubContent';
export const metadata:Metadata={title:'Knowledge Hub | SCeNe Coalition',description:'Stories, articles, events and technical notes from nature-based solution work across Southeast Asia.'};
export default function KnowledgeHub(){return <Shell><main><PageHero title="Learn from the work happening on the ground." intro="Stories, articles, events and technical notes will make field learning useful to frontline organisations, funders and public institutions across the region." image="/images/project-small.jpg" />
  <section className="hub section"><KnowledgeHubContent /></section>
  <section className="collaborate"><h2>Have knowledge the region can use?</h2><p>Work with SCeNe on a story, technical note or learning event.</p><Link className="button button-light" href="/contact">Talk to us</Link></section>
  </main></Shell>}
