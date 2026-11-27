'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Download } from 'lucide-react';
import { products } from '@/lib/products';

type Offer = {
  slug: string;
  name: string;
  outcome: string;
};

// Menu icons keyed by offer slug. Inline SVG so the nav carries no icon dependency.
const offerIcons: Record<string, ReactNode> = {
  tool: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3Z" /><path d="M9 3v15" /><path d="M15 6v15" /></svg>,
  criteria: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></svg>,
  incubator: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21v-8" /><path d="M12 13c0-3.3-2.7-6-6-6 0 3.3 2.7 6 6 6Z" /><path d="M12 13c0-3.9 3.1-7 7-7 0 3.9-3.1 7-7 7Z" /></svg>,
  portfolio: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>,
};

const hubIcons: Record<string, ReactNode> = {
  publications: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" /><path d="M14 3v5h5" /><path d="M9 13h6" /><path d="M9 17h6" /></svg>,
  articles: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h12v14H6a2 2 0 0 1-2-2V5Z" /><path d="M16 9h4v8a2 2 0 0 1-4 0" /><path d="M8 9h4" /><path d="M8 13h4" /></svg>,
  events: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4" /><path d="M8 3v4" /><path d="M3 10h18" /></svg>,
  gallery: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></svg>,
  'technical-resources': <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="m8 8-4 4 4 4" /><path d="m16 8 4 4-4 4" /><path d="m14 4-4 16" /></svg>,
  all: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>,
};

// "Other Product" switcher beside the SCeNe mark, same pattern as the NbS Tool's nav.sitenav. The products are listed in lib/products.ts.
const caret = <svg className="nav-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;

// Desktop nav only — see the note in the mobile bar below.
function LanguageToggle() {
  return <div className="lang-toggle" role="group" aria-label="Language">
    <button type="button" className="lang-option" aria-pressed="true">EN</button>
    <button type="button" className="lang-option" aria-pressed="false" disabled title="Bahasa Indonesia is not available yet">ID</button>
  </div>;
}

export default function HeaderNavigation({ offers, hub }: { offers: readonly Offer[]; hub: readonly Offer[] }) {
  const switchRef = useRef<HTMLDetailsElement>(null);
  const hubMenuRef = useRef<HTMLDetailsElement>(null);
  const mobileMenuRef = useRef<HTMLDetailsElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // On a product's own pages the bar belongs to that product: its logo, its in-page links and its primary action
  // replace the coalition's. Everywhere else `current` is undefined and the bar is the coalition's.
  const pathname = usePathname();
  const current = products.find((p) => p.href && (pathname === p.href || pathname.startsWith(`${p.href}/`)));
  const links = current?.links;
  const action = current?.action;
  const [inView, setInView] = useState<string>(); // the in-page link whose section is on screen
  const [tipDismissed, setTipDismissed] = useState(false); // Escape hides the action's tooltip until the pointer or focus leaves

  // Mark the section in view: whichever one crosses a line just above the middle of the screen.
  useEffect(() => {
    if (!links) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setInView(`#${entry.target.id}`);
    }, { rootMargin: '-45% 0px -55% 0px' });
    for (const link of links) { const section = document.querySelector(link.href); if (section) observer.observe(section); }
    return () => observer.disconnect();
  }, [links]);

  // Native details menus do not close on outside clicks, so both menus share explicit dismissal behavior.
  useEffect(() => {
    const menus = [switchRef, hubMenuRef, mobileMenuRef];

    const closeOnOutsidePointer = (event: PointerEvent) => {
      for (const menuRef of menus) {
        const menu = menuRef.current;
        if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setTipDismissed(true);
      for (const menuRef of menus) {
        const menu = menuRef.current;
        if (!menu?.open) continue;
        menu.open = false;
        menu.querySelector<HTMLElement>('summary')?.focus();
      }
    };

    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  // Hide the header on downward scroll, reveal it on the way back up.
  useEffect(() => {
    const header = navRef.current?.closest('header');
    if (!header) return;

    // Below this the header always stays put, so the top of the page never flickers.
    const REVEAL_ZONE = 120;
    let lastY = window.scrollY;
    let queued = false;

    const update = () => {
      queued = false;
      const y = window.scrollY;
      const menuOpen = Boolean(switchRef.current?.open || hubMenuRef.current?.open || mobileMenuRef.current?.open);
      // Hiding the bar out from under an open menu is disorienting, so keep it while one is open.
      header.toggleAttribute('data-nav-hidden', !menuOpen && y > lastY && y > REVEAL_ZONE);
      lastY = y;
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      header.removeAttribute('data-nav-hidden');
    };
  }, []);

  const closeDesktopMenu = () => {
    if (switchRef.current) switchRef.current.open = false;
    if (hubMenuRef.current) hubMenuRef.current.open = false;
  };

  const closeMobileMenu = () => {
    if (mobileMenuRef.current) mobileMenuRef.current.open = false;
  };

  return <>
    <div className="brand-wrap">
      {current?.href
        // Phones get the icon mark alone, so the bar still fits at 320px.
        ? <Link className="brand brand-product" href={current.href} aria-label={`${current.name} home`}>
          <Image className={`h-9 w-auto${current.icon ? ' max-sm:hidden' : ''}`} src={current.logo} alt={current.name} width={current.width} height={76} unoptimized priority />
          {current.icon && <Image className="h-9 w-auto sm:hidden" src={current.icon} alt={current.name} width={80} height={76} unoptimized priority />}
        </Link>
        : <Link className="brand" href="/" aria-label="SCeNe Coalition home"><Image src="/images/scene-logo.png" alt="SCeNe Coalition" width={360} height={133} priority /></Link>}
      <span className="brand-rule" aria-hidden="true" />
      <details className="product-switch" ref={switchRef}>
        <summary aria-describedby="product-switch-tip"><span>Other<br />Product</span>{caret}<span className="product-switch-tip" id="product-switch-tip" aria-hidden="true">See other SCeNe Coalition NbS digital products</span></summary>
        <div className="product-switch-menu">
          <Link className="psm-item psm-scene" href="/" aria-current={current ? undefined : 'page'} onClick={closeDesktopMenu}><Image src="/images/scene-logo.png" alt="" width={360} height={133} />SCeNe Coalition{!current && <span className="psm-tag">Current</span>}</Link>
          <hr className="psm-rule" />
          {products.map((p) => p.soon || !p.href
            ? <div key={p.slug} className="psm-item is-disabled" aria-disabled="true"><Image src={p.logo} alt={p.name} width={p.width} height={76} unoptimized /><span className="psm-tag psm-soon">Coming soon</span></div>
            : <Link key={p.slug} className="psm-item" href={p.href} aria-current={p === current ? 'page' : undefined} onClick={closeDesktopMenu}><Image src={p.logo} alt={p.name} width={p.width} height={76} unoptimized />{p === current && <span className="psm-tag">Current</span>}</Link>)}
        </div>
      </details>
    </div>
    <nav className="desktop-nav" aria-label="Primary navigation" ref={navRef}>
      {links ? links.map((l) => <a key={l.href} href={l.href} aria-current={inView === l.href ? 'location' : undefined}>{l.label}</a>) : <>
      <Link href="/about">About</Link>
      <details className="nav-menu nav-menu-end" ref={hubMenuRef}>
        <summary>Knowledge hub<svg className="nav-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
        <div className="nav-popover">
          {hub.map((c) => <Link key={c.slug} href={`/knowledge-hub/${c.slug}`} onClick={closeDesktopMenu}><span className="nav-popover-icon" aria-hidden="true">{hubIcons[c.slug]}</span><span className="nav-popover-copy"><strong>{c.name}</strong><span>{c.outcome}</span></span></Link>)}
          <Link href="/knowledge-hub" onClick={closeDesktopMenu}><span className="nav-popover-icon" aria-hidden="true">{hubIcons.all}</span><span className="nav-popover-copy"><strong>Everything in the hub</strong><span>Search and filter all resources.</span></span></Link>
        </div>
      </details>
      </>}
      <LanguageToggle />
      {action
        // The tooltip sits beside the link, not inside it: it describes the link without becoming its name.
        ? <span className="nav-tip-host" data-dismissed={tipDismissed ? '' : undefined} onPointerLeave={() => setTipDismissed(false)} onBlur={() => setTipDismissed(false)}>
          <a className="nav-action inline-flex items-center gap-2" href={action.href} download aria-describedby="nav-action-tip"><Download className="size-4" aria-hidden="true" />{action.label}</a>
          <span className="nav-tip" id="nav-action-tip" role="tooltip">{action.tip}</span>
        </span>
        : <Link className="nav-action" href="/contact">Get involved</Link>}
    </nav>
    <div className="mobile-bar">
      {/* No language toggle here: ID is not available yet, and a disabled control
          is not worth a quarter of the mobile header. The footer already says
          "Bahasa Indonesia next". Restore this when the translation ships. */}
      <details className="mobile-menu" ref={mobileMenuRef}>
        <summary aria-label="Open navigation"><span className="mobile-menu-icon" aria-hidden="true"><span /><span /><span /></span>Menu</summary>
        <nav>
          {links ? links.map((l) => <a key={l.href} href={l.href} onClick={closeMobileMenu}>{l.label}</a>) : <>
          <Link href="/about" onClick={closeMobileMenu}>About</Link>
          <span className="mobile-menu-label">Knowledge hub</span>
          <Link href="/knowledge-hub" onClick={closeMobileMenu}><span className="mobile-offer-icon" aria-hidden="true">{hubIcons.all}</span>Everything in the hub</Link>
          {hub.map((c) => <Link key={c.slug} href={`/knowledge-hub/${c.slug}`} onClick={closeMobileMenu}><span className="mobile-offer-icon" aria-hidden="true">{hubIcons[c.slug]}</span>{c.name}</Link>)}
          <span className="mobile-menu-label">What we offer</span>
          {offers.map((offer) => <Link key={offer.slug} href={`/what-we-offer/${offer.slug}`} onClick={closeMobileMenu}><span className="mobile-offer-icon" aria-hidden="true">{offerIcons[offer.slug]}</span>{offer.name}</Link>)}
          </>}
          {action
            // No hover on touch, so the tooltip text is a visible line under the button.
            ? <>
              <a className="mobile-cta" href={action.href} download aria-describedby="mobile-action-tip" onClick={closeMobileMenu}><Download className="size-4" aria-hidden="true" />{action.label}</a>
              <p className="m-0 px-3 pt-2 text-center text-xs text-muted-foreground" id="mobile-action-tip">{action.tip}</p>
            </>
            : <Link className="mobile-cta" href="/contact" onClick={closeMobileMenu}>Get involved</Link>}
        </nav>
      </details>
    </div>
  </>;
}
