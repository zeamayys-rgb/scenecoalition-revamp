import Image from 'next/image';
import Link from 'next/link';
import { Rubik } from 'next/font/google';
import './asean.css';
import { BASE, categories } from './content';
import Nav from './Nav';
import { vars } from './tokens';

// Everything under /products/knowledge-hub-asean renders inside this wrapper: ASEAN tokens (tokens.ts), styles (asean.css) and
// the hub's own header and footer. None of the SCeNe header, footer or logo. Pages here must not use <Shell>.
const rubik = Rubik({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-rubik' });

// The whole module is a preview with sample content: keep it out of search engines until it is real.
export const metadata = { robots: { index: false, follow: false } };

export default function AseanLayout({ children }: { children: React.ReactNode }) {
  return <div className={`asean ${rubik.variable}`} style={vars}>
    <a href="#main" className="ak-skip">Skip to content</a>
    <p className="ak-preview">Preview. Sample content, not for public release.</p>
    <header className="ak-header"><div className="ak-wrap">
      {/* The emblem is ASEAN's. Publishing it needs the ASEAN Secretariat's permission: see Open questions on the design system page. */}
      <Link href={BASE} className="ak-brand">
        <Image src="/images/asean-emblem.png" alt="" width={48} height={48} priority />
        <span>ASEAN Knowledge Hub<small>Nature-based solutions</small></span>
      </Link>
      <Nav />
    </div></header>
    {children}
    <footer className="ak-footer"><div className="ak-wrap">
      <div><strong>ASEAN Knowledge Hub</strong><p>Partner credits and legal links go here.</p></div>
      <ul>{categories.map((c) => <li key={c.slug}><Link href={`${BASE}/${c.slug}`}>{c.name}</Link></li>)}</ul>
    </div></footer>
  </div>;
}
