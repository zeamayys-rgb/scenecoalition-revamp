import Link from 'next/link';
import Image from 'next/image';

export const offers = [
  { slug: 'tool', name: 'NbS Tool', outcome: 'Understand your area with credible spatial data.', audience: 'Frontline organisations and project teams' },
  { slug: 'criteria', name: 'NbS Criteria', outcome: 'Build climate, biodiversity and social integrity into the project.', audience: 'Implementers, funders and standards bodies' },
  { slug: 'incubator', name: 'NbS Incubator', outcome: 'Turn an early idea into a fundable project.', audience: 'Frontline organisations with a place to protect' },
  { slug: 'portfolio', name: 'NbS Portfolio', outcome: 'Find high-integrity nature-based projects in the region.', audience: 'Funders and investors' },
];

export function Header() {
  return <header className="site-header">
    <Link className="brand" href="/" aria-label="SCeNe Coalition home"><Image src="/images/scene-logo.png" alt="SCeNe Coalition" width={300} height={84} priority /></Link>
    <nav className="desktop-nav" aria-label="Primary navigation">
      <Link href="/about">About</Link>
      <details className="nav-menu"><summary>What we offer</summary><div className="nav-popover">{offers.map(o => <Link key={o.slug} href={`/what-we-offer/${o.slug}`}><strong>{o.name}</strong><span>{o.outcome}</span></Link>)}</div></details>
      <Link href="/knowledge-hub">Knowledge hub</Link>
      <span className="language" aria-label="English selected. Bahasa Indonesia is planned.">EN</span>
      <Link className="nav-action" href="/contact">Get involved</Link>
    </nav>
    <details className="mobile-menu"><summary aria-label="Open navigation">Menu</summary><nav><Link href="/about">About</Link><span>What we offer</span>{offers.map(o=><Link key={o.slug} href={`/what-we-offer/${o.slug}`}>{o.name}</Link>)}<Link href="/knowledge-hub">Knowledge hub</Link><Link href="/contact">Get involved</Link></nav></details>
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

export function AudienceFork({ closing=false }: { closing?: boolean }) {
  return <section className={closing ? 'fork closing-fork' : 'fork'}>
    <div><h2>{closing ? 'Choose your next step.' : 'Start with what you need.'}</h2><p>Each path leads to the evidence, support or projects most useful to you.</p></div>
    <div className="fork-links">
      <Link href="/what-we-offer/tool"><span>I protect a place or community</span><strong>Use data to shape the project</strong></Link>
      <Link href="/what-we-offer/portfolio"><span>I fund nature-based solutions</span><strong>Explore the regional pipeline</strong></Link>
      <Link href="/what-we-offer/criteria"><span>I shape policy or standards</span><strong>Use practical integrity guidance</strong></Link>
    </div>
  </section>;
}

export function PageHero({ title, intro, audience, image='/images/overview-bg.jpg' }: { title:string; intro:string; audience?:string; image?:string }) {
  return <section className="page-hero"><Image src={image} alt="Southeast Asian landscape from SCeNe project assets" fill sizes="100vw" priority /><div className="page-hero-copy">{audience && <p className="audience-line">For {audience}</p>}<h1>{title}</h1><p>{intro}</p></div></section>;
}
