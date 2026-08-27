import Link from 'next/link';
import Image from 'next/image';
import HeaderNavigation from './HeaderNavigation';

export const offers = [
  { slug: 'tool', name: 'NbS Tool', outcome: 'Understand your area with credible spatial data.', audience: 'Frontline organisations and project teams', detail: 'Assess your area with regional spatial data — baseline and estimated benefits, exportable for project documentation.' },
  { slug: 'criteria', name: 'NbS Criteria', outcome: 'Build climate, biodiversity and social integrity into the project.', audience: 'Implementers, funders and standards bodies', detail: '| Know the bar: minimum requirements and a progression pathway for high-integrity climate, biodiversity and social outcomes.' },
  { slug: 'incubator', name: 'NbS Incubator', outcome: 'Turn an early idea into a fundable project.', audience: 'Frontline organisations with a place to protect', detail: '| Hands-on support to scope, design and launch your project — from pre-feasibility through to carbon sales.' },
  { slug: 'portfolio', name: 'NbS Portfolio', outcome: 'Find high-integrity nature-based projects in the region.', audience: 'Funders and investors', detail: '| A curated showcase of high-integrity, triple-benefit projects — directing market demand and climate finance to where it counts.' },
];

export function Header() {
  return <header className="site-header">
    <Link className="brand" href="/" aria-label="SCeNe Coalition home"><Image src="/images/scene-logo.png" alt="SCeNe Coalition" width={300} height={84} priority /></Link>
    <HeaderNavigation offers={offers} />
  </header>;
}

export function Footer() {
  return <footer className="footer">
    <div className="footer-lead"><Image src="/images/scene-logo-light.png" alt="SCeNe Coalition" width={300} height={84} /><p>Helping frontline organisations across Southeast Asia build nature-based solutions that work for climate, nature and people.</p><Link className="button button-spring" href="/contact">Talk to the coalition</Link></div>
    <div className="footer-links"><div><strong>Explore</strong><Link href="/about">About</Link><Link href="/knowledge-hub">Knowledge hub</Link><Link href="/contact">Get involved</Link></div><div><strong>What we offer</strong>{offers.map(o=><Link key={o.slug} href={`/what-we-offer/${o.slug}`}>{o.name}</Link>)}</div><div><strong>Language</strong><span>English</span><span className="muted-light">Bahasa Indonesia next</span></div></div>
    <div className="footer-bottom"><span>© 2026 SCeNe Coalition</span><span>Nature-based solutions for Southeast Asia</span></div>
  </footer>;
}

export function Shell({ children }: { children: React.ReactNode }) { return <><Header />{children}<Footer /></>; }

export function ApprovalSlot({ title, detail, className='' }: { title: string; detail: string; className?: string }) {
  return <aside className={`approval-slot ${className}`} aria-label={`Content requiring confirmation: ${title}`}><span>Needs your confirmation</span><strong>{title}</strong><p>{detail}</p></aside>;
}

function ForkIcon({ type }: { type: 'protect' | 'fund' | 'policy' }) {
  const common = {
    viewBox: '0 0 32 32',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  if (type === 'protect') return <svg {...common}>
    <path d="M16 3.5 26 7v7.6c0 6.3-4 11-10 13.9-6-2.9-10-7.6-10-13.9V7l10-3.5Z" />
    <path d="M11 18.8c4.8.2 8.4-2.7 9.5-8-4.8-.1-8.6 2.6-9.5 8Z" />
    <path d="M11.2 21c1.7-3.1 4.1-5.5 7.2-7.3" />
  </svg>;

  if (type === 'fund') return <svg {...common}>
    <circle cx="16" cy="16" r="12" />
    <path d="M16 23.5v-8.1" />
    <path d="M16 16.8c-4.2-.1-6.5-2-6.7-5.8 4.1 0 6.4 1.9 6.7 5.8Z" />
    <path d="M16 20.2c3.9-.1 6-1.9 6.2-5.3-3.7 0-5.9 1.7-6.2 5.3Z" />
  </svg>;

  return <svg {...common}>
    <path d="M8 4.5h11l5 5v18H8v-23Z" />
    <path d="M19 4.5v5h5M12 14h7M12 18h5" />
    <path d="m12 23 2 2 5-5" />
  </svg>;
}

export function AudienceFork({ closing=false }: { closing?: boolean }) {
  return <section id={closing ? undefined : 'start-with-what-you-need'} className={closing ? 'fork closing-fork' : 'fork'}>
    <div><h2>{closing ? 'Choose your next step.' : 'Start with what you need.'}</h2><p>Each path leads to the evidence, support or projects most useful to you.</p></div>
    <div className="fork-links">
      <Link href="/what-we-offer/tool"><span className="fork-icon"><ForkIcon type="protect" /></span><span>I protect a place or community</span><strong>Use data to shape the project</strong></Link>
      <Link href="/what-we-offer/portfolio"><span className="fork-icon"><ForkIcon type="fund" /></span><span>I fund nature-based solutions</span><strong>Explore the regional pipeline</strong></Link>
      <Link href="/what-we-offer/criteria"><span className="fork-icon"><ForkIcon type="policy" /></span><span>I shape policy or standards</span><strong>Use practical integrity guidance</strong></Link>
    </div>
  </section>;
}

export function PageHero({ title, intro, audience, image='/images/overview-bg.jpg' }: { title:string; intro:string; audience?:string; image?:string }) {
  return <section className="page-hero"><Image src={image} alt="Southeast Asian landscape from SCeNe project assets" fill sizes="100vw" priority /><div className="page-hero-copy">{audience && <p className="audience-line">For {audience}</p>}<h1>{title}</h1><p>{intro}</p></div></section>;
}
