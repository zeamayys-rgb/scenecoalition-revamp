import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ClosingCta from '../../ClosingCta';
import { PageHero, Shell } from '../../components';
import '../[slug]/offer.css';
import './portfolio.css';
import { ProjectCards, projects } from './projects';

// The NbS Portfolio's main entry: the introduction and the four project cards, each leading to its profile at
// /what-we-offer/portfolio/<slug> (see projects.tsx). Copy source: "NbS Portfolio Introduction Text" in the SCeNe team's
// "Website Overview" folder (Dec 2026). The wording is the coalition's own.
const rainbowCredit = 'Photo: Mushaful Imam, Hutan Kita Institute/SCeNe Coalition';
const droneCredit = 'Photo: Reinaldo Budijaya Ngolong, Burung Indonesia/SCeNe Coalition';

export const metadata: Metadata = {
  title: 'NbS Portfolio | SCeNe Coalition',
  description: 'High-integrity, community-led nature-based solutions projects developed with support from the SCeNe Coalition: Teluk Pambang, Mbeliling and Semendo in Indonesia, and Kibongcog in the Philippines.',
};

const support = ['Literature reviews', 'Carbon standards benchmarking', 'Gap analyses', 'Field visits', 'Participatory mapping', 'Early biodiversity and community baseline data collection', 'Land cover validation', 'Targeted training for frontline partners'];

const split = 'section grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20';
const prose = 'portfolio-prose min-w-0 max-w-[62ch] text-lead';

export default function PortfolioPage() {
  return <Shell><main>
    <PageHero
      title="Frontline-led projects for climate, nature and people."
      intro="High-integrity, community-led nature-based solutions projects, developed with support from the SCeNe Coalition."
      image="/images/portfolio/semendo-rainbow.jpg"
      alt="A rainbow over forested hills in Semendo, Indonesia"
      credit={rainbowCredit}
      action={<div className="flex flex-wrap gap-3"><Link className="button button-spring whitespace-nowrap" href="#projects">See the projects</Link><Link className="button button-light whitespace-nowrap" href="/contact">Get in touch</Link></div>}
    />

    <section className={split} aria-labelledby="portfolio-intro">
      <h2 id="portfolio-intro" className="min-w-0 [overflow-wrap:break-word]">The SCeNe NbS Portfolio.</h2>
      <div className={prose}>
        <p>Across Southeast Asia, frontline organisations are protecting and restoring some of the region’s most important landscapes, working hand in hand with communities, Indigenous Peoples, local institutions and government partners to deliver nature-based solutions where they matter most.</p>
        <p>The SCeNe Coalition’s second workstream, the NbS Portfolio, brings these efforts into view. It showcases high-integrity, community-led NbS projects being developed with support from the SCeNe Coalition, demonstrating how local leadership, strong technical foundations and long-term partnership can move promising project ideas towards feasibility, investment readiness and scale.</p>
        <p>The first four projects featured here have received support through SCeNe’s NbS Incubator, a core pillar of the Coalition that connects frontline organisations to the technical guidance, capacity support and financing pathways they need to strengthen and scale their work.</p>
      </div>
    </section>

    <section id="projects" className="section focus-ink bg-surface-2" aria-labelledby="projects-title">
      <div className="section-heading"><h2 id="projects-title">The first featured projects.</h2><p>The first SCeNe NbS Portfolio features four Incubator-supported pilot projects.</p></div>
      <ProjectCards items={projects} />
      <div className={`${prose} mt-[var(--heading-gap)]`}>
        <p>Together, these projects show the diversity of Southeast Asia’s NbS opportunity, from mangrove and peatland restoration, to community forestry, forest protection, agroforestry and Indigenous-led conservation.</p>
        <p className="text-muted-foreground">They also provide practical learning for the Coalition: how the NbS Tool, NbS Criteria and Incubator can work together to support stronger project development, while ensuring that climate, biodiversity and community outcomes remain equally visible.</p>
      </div>
    </section>

    <section className={split} aria-labelledby="portfolio-why">
      <h2 id="portfolio-why" className="min-w-0 [overflow-wrap:break-word]">Why this portfolio exists.</h2>
      <div className={prose}>
        <p>High-integrity NbS is about more than carbon potential or hectares restored. It depends on credible project design, biodiversity outcomes, community participation, safeguards, benefit-sharing, governance and long-term durability, all areas the Coalition has developed guidance on through its NbS Resources workstream.</p>
        <p>SCeNe’s portfolio is designed to make that process visible. Each project profile highlights not only the landscape and conservation opportunity, but also the frontline organisation leading implementation, the project’s stage of development, and the emerging benefits for climate, nature and people.</p>
        <p>We hope this page helps our partners better understand what it takes to develop NbS projects that are locally grounded, technically credible and aligned with high-integrity principles.</p>
      </div>
    </section>

    <figure className="relative m-0 aspect-[16/7] min-h-[320px] w-full overflow-hidden bg-forest">
      <Image src="/images/portfolio/mbeliling-hills.jpg" alt="Aerial view of forested hills with a village along a road in the Mbeliling landscape, Indonesia" fill sizes="100vw" className="object-cover" />
      <figcaption className="absolute bottom-4 right-[var(--pad-x)] m-0 rounded-control bg-forest px-2 py-1 text-xs text-on-dark">{droneCredit}</figcaption>
    </figure>

    <section className="section focus-ink" aria-labelledby="portfolio-resources">
      <div className="section-heading"><h2 id="portfolio-resources">Built on SCeNe’s NbS Resources.</h2><p>The portfolio is closely linked to SCeNe’s NbS Resources workstream, including the NbS Tool and the SCeNe Criteria for High-Quality NbS Carbon Projects.</p></div>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
        <article className="resource min-w-0 pt-6">
          <h3 className="m-0">NbS Tool</h3>
          <p className="text-muted-foreground">The NbS Tool supports early-stage project scoping and planning through spatial analysis, baseline information, intervention insights and project documentation support. It has since evolved into a more integrated project development platform, linking early-stage screening with feasibility, investment readiness and project management.</p>
          <Link className="text-link" href="/what-we-offer/tool">About the NbS Tool</Link>
        </article>
        <article className="resource min-w-0 pt-6">
          <h3 className="m-0">NbS Criteria</h3>
          <p className="text-muted-foreground">The NbS Criteria provide a shared framework for high-integrity project design, bringing together guidance on carbon, biodiversity, community safeguards and implementation quality.</p>
          <Link className="text-link" href="/what-we-offer/criteria">About the NbS Criteria</Link>
        </article>
      </div>
      <p className={`${prose} mb-0 mt-[var(--heading-gap)]`}>Together, these resources help frontline organisations and project partners move from early ideas towards stronger, more credible designs. We will keep growing them as open-access tools, so frontline organisations have the guidance they need to get their projects off the ground.</p>
    </section>

    <section className={`${split} focus-ink bg-surface-2`} aria-labelledby="portfolio-support">
      <div className="min-w-0">
        <h2 id="portfolio-support" className="[overflow-wrap:break-word]">From tools to action: the NbS Incubator.</h2>
        <div className="portfolio-prose max-w-[52ch] text-lead">
          <p>The NbS Incubator turns SCeNe’s shared tools and standards into practical support for frontline organisations. It draws on the Coalition’s member networks and technical expertise to help project teams address key barriers, from feasibility assessment and data gaps, to safeguards, carbon methodologies, benefit sharing, governance and financing readiness.</p>
          <p className="text-muted-foreground">This approach reflects SCeNe’s broader purpose: not to replace local leadership, but to strengthen the enabling conditions around it.</p>
        </div>
        <Link className="text-link" href="/what-we-offer/incubator">About the NbS Incubator</Link>
      </div>
      <div className="min-w-0">
        <p className="m-0 text-sm text-muted-foreground">For the first four portfolio projects, Incubator support has included:</p>
        <ul className="m-0 mt-4 list-none border-t border-line p-0">
          {support.map(item => <li key={item} className="border-b border-line px-1 py-5 font-semibold">{item}</li>)}
        </ul>
      </div>
    </section>

    <section className={`${split} bg-forest text-on-dark`} aria-labelledby="portfolio-leadership">
      <h2 id="portfolio-leadership" className="min-w-0 [overflow-wrap:break-word]">Frontline leadership in practice.</h2>
      <div className={prose}>
        <p>This NbS Portfolio is built on a simple conviction: the organisations and communities who know these landscapes best should lead the work of protecting them. Frontline organisations already hold the trust, relationships and local knowledge that make nature-based solutions possible. SCeNe’s role is not to step into that leadership, but to stand beside it, turning long-standing community relationships and landscape knowledge into high-integrity projects that can endure.</p>
        <p>The network does this by opening doors that are often out of reach for frontline organisations working alone: hands-on technical support, shared tools and standards, peer learning across the region, and access to the funders, partners and platforms needed to move a project from idea to reality. In practice, this means a frontline organisation gains not just capacity, but a genuine pathway, and a seat in a regional community shaping what high-quality NbS looks like across Southeast Asia.</p>
        <p>That approach was on display at the Philanthropy Asia Alliance Summit side event, “Livelihoods That Last: Women-Led Solutions for Nature and Communities,” co-hosted by the Asia Community Foundation and The Nature Conservancy at Mandai Rainforest Resort in Singapore. There, Jimbea Lucino, Programme Manager for Culture-Based Conservation at the Philippine Eagle Foundation, one of SCeNe’s Incubator partners, shared her work as a powerful example of locally led conservation in practice. The room heard first-hand why durable outcomes depend on community-centred design, long-term trust, inclusive leadership, local knowledge, and flexible, patient capital.</p>
        <p className="font-semibold text-spring">That message sits at the heart of this portfolio: high-integrity NbS must be built with, and led by, the people who call these landscapes home.</p>
      </div>
    </section>

    <ClosingCta id="portfolio-cta" title="Would you like to get in touch?" image="/images/portfolio/semendo-rainbow.jpg" credit={rainbowCredit}><Link className="button button-light shrink-0 self-start whitespace-nowrap md:self-end" href="/contact">Get in touch</Link></ClosingCta>
  </main></Shell>;
}
