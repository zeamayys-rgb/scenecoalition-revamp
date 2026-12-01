import Link from 'next/link';
import Image from 'next/image';
import HeaderNavigation from './HeaderNavigation';
import MaintenanceBanner from './MaintenanceBanner';
import PersonaArt from './PersonaArt';

export const offers = [
  { slug: 'tool', name: 'NbS Tool', outcome: 'Understand your area with credible spatial data.', audience: 'Frontline organisations and project teams', detail: 'Assess your area with regional spatial data: baseline and estimated benefits, exportable for project documentation.' },
  { slug: 'criteria', name: 'NbS Criteria', outcome: 'Build climate, biodiversity and social integrity into the project.', audience: 'Implementers, funders and standards bodies', detail: 'Know the bar: minimum requirements and a progression pathway for high-integrity climate, biodiversity and social outcomes.' },
  { slug: 'incubator', name: 'NbS Incubator', outcome: 'Turn an early idea into a fundable project.', audience: 'Frontline organisations with a place to protect', detail: 'Hands-on support to scope, design and launch your project, from pre-feasibility through to carbon sales.' },
  { slug: 'portfolio', name: 'NbS Portfolio', outcome: 'Find high-integrity nature-based projects in the region.', audience: 'Funders and investors', detail: 'A curated showcase of high-integrity, triple-benefit projects, directing market demand and climate finance to where it counts.' },
];

// Knowledge Hub menu. Slugs match the CMS categories; descriptions are the categories' own.
// ponytail: listed here so the header needs no database call on every page; update it if a category is added or renamed.
export const hubCategories = [
  { slug: 'publications', name: 'Publications', outcome: 'Reports, modules and papers to download.' },
  { slug: 'articles', name: 'Articles', outcome: 'News, press releases, blogs and stories from the field.' },
  { slug: 'events', name: 'Events', outcome: 'Upcoming and past events, with agendas and recordings.' },
  { slug: 'gallery', name: 'Gallery', outcome: 'Photos, event albums and videos.' },
  // ponytail: Technical Resources hidden for now; uncomment to restore (and the tile filter in knowledge-hub/page.tsx)
  // { slug: 'technical-resources', name: 'Technical Resources', outcome: 'API references and developer documentation.' },
];

export function Header() {
  return <header className="site-header">
    <HeaderNavigation offers={offers} hub={hubCategories} />
  </header>;
}

export function Footer() {
  return <footer className="footer">
    <div className="footer-lead"><Image src="/images/scene-logo-light.png" alt="SCeNe Coalition" width={150} height={56} /><p>Helping frontline organisations across Southeast Asia build nature-based solutions that work for climate, nature and people.</p><Link className="button button-spring" href="/contact">Talk to the coalition</Link></div>
    <div className="footer-links"><div><strong>Explore</strong><Link href="/about">About</Link><Link href="/knowledge-hub">Knowledge hub</Link><Link href="/contact">Get involved</Link></div><div><strong>What we offer</strong>{offers.map(o=><Link key={o.slug} href={`/what-we-offer/${o.slug}`}>{o.name}</Link>)}</div><div><strong>Language</strong><span>English</span><span className="muted-light">Bahasa Indonesia next</span></div></div>
    <div className="footer-bottom"><span>© 2026 SCeNe Coalition</span><span>Nature-based solutions for Southeast Asia</span></div>
  </footer>;
}

// The skip link lands on an empty anchor just before the page's <main>, so no page has to carry an id for it.
export function Shell({ children }: { children: React.ReactNode }) { return <><a className="skip-link" href="#main">Skip to main content</a><MaintenanceBanner /><Header /><div id="main" tabIndex={-1} />{children}<Footer /></>; }

export function ApprovalSlot({ title, detail, className='' }: { title: string; detail: string; className?: string }) {
  return <aside className={`approval-slot ${className}`} aria-label={`Content requiring confirmation: ${title}`}><span>Needs your confirmation</span><strong>{title}</strong><p>{detail}</p></aside>;
}

const forkPaths = [
  { href: '/what-we-offer/tool', art: 'place' as const, product: 'NbS Tool', persona: 'I protect a place or community', action: 'Use data to shape the project' },
  { href: '/what-we-offer/portfolio', art: 'pipeline' as const, product: 'NbS Portfolio', persona: 'I fund nature-based solutions', action: 'Explore the regional pipeline' },
  { href: '/what-we-offer/criteria', art: 'standards' as const, product: 'NbS Criteria', persona: 'I shape policy or standards', action: 'Use practical integrity guidance' },
];

export function AudienceFork({ closing=false }: { closing?: boolean }) {
  return <section id={closing ? undefined : 'start-with-what-you-need'} className={closing ? 'fork closing-fork' : 'fork'}>
    <div><h2>{closing ? 'Choose your next step.' : 'Start with what you need.'}</h2><p>Each path leads to the evidence, support or projects most useful to you.</p></div>
    <div className="fork-links">
      {forkPaths.map(p => <Link key={p.href} href={p.href}>
        <PersonaArt type={p.art} product={p.product} />
        <div className="fork-copy"><h3>{p.persona}</h3><strong>{p.action}<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5" /></svg></strong></div>
      </Link>)}
    </div>
  </section>;
}

// `credit` is the photo credit as printed in its source; it sits bottom right in the same style as the other photo credits.
export function PageHero({ title, intro, audience, image='/images/overview-bg.jpg', alt='Southeast Asian landscape from SCeNe project assets', credit }: { title:string; intro:string; audience?:string; image?:string; alt?:string; credit?:string }) {
  return <section className="page-hero"><Image src={image} alt={alt} fill sizes="100vw" priority /><div className="page-hero-copy">{audience && <p className="audience-line">For {audience}</p>}<h1>{title}</h1><p>{intro}</p></div>{credit && <p className="absolute bottom-4 right-[var(--pad-x)] z-[1] m-0 text-xs text-on-dark-muted">{credit}</p>}</section>;
}
