'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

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

// Desktop nav only — see the note in the mobile bar below.
function LanguageToggle() {
  return <div className="lang-toggle" role="group" aria-label="Language">
    <button type="button" className="lang-option" aria-pressed="true">EN</button>
    <button type="button" className="lang-option" aria-pressed="false" disabled title="Bahasa Indonesia is not available yet">ID</button>
  </div>;
}

export default function HeaderNavigation({ offers }: { offers: readonly Offer[] }) {
  const desktopMenuRef = useRef<HTMLDetailsElement>(null);
  const mobileMenuRef = useRef<HTMLDetailsElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // Native details menus do not close on outside clicks, so both menus share explicit dismissal behavior.
  useEffect(() => {
    const menus = [desktopMenuRef, mobileMenuRef];

    const closeOnOutsidePointer = (event: PointerEvent) => {
      for (const menuRef of menus) {
        const menu = menuRef.current;
        if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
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
      const menuOpen = Boolean(desktopMenuRef.current?.open || mobileMenuRef.current?.open);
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
    if (desktopMenuRef.current) desktopMenuRef.current.open = false;
  };

  const closeMobileMenu = () => {
    if (mobileMenuRef.current) mobileMenuRef.current.open = false;
  };

  return <>
    <nav className="desktop-nav" aria-label="Primary navigation" ref={navRef}>
      <Link href="/about">About</Link>
      <details className="nav-menu" ref={desktopMenuRef}>
        <summary>What we offer<svg className="nav-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
        <div className="nav-popover">{offers.map((offer) => <Link key={offer.slug} href={`/what-we-offer/${offer.slug}`} onClick={closeDesktopMenu}><span className="nav-popover-icon" aria-hidden="true">{offerIcons[offer.slug]}</span><span className="nav-popover-copy"><strong>{offer.name}</strong><span>{offer.outcome}</span></span></Link>)}</div>
      </details>
      <Link href="/knowledge-hub">Knowledge hub</Link>
      <LanguageToggle />
      <Link className="nav-action" href="/contact">Get involved</Link>
    </nav>
    <div className="mobile-bar">
      {/* No language toggle here: ID is not available yet, and a disabled control
          is not worth a quarter of the mobile header. The footer already says
          "Bahasa Indonesia next". Restore this when the translation ships. */}
      <details className="mobile-menu" ref={mobileMenuRef}>
        <summary aria-label="Open navigation"><span className="mobile-menu-icon" aria-hidden="true"><span /><span /><span /></span>Menu</summary>
        <nav>
          <Link href="/about" onClick={closeMobileMenu}>About</Link>
          <Link href="/knowledge-hub" onClick={closeMobileMenu}>Knowledge hub</Link>
          <span className="mobile-menu-label">What we offer</span>
          {offers.map((offer) => <Link key={offer.slug} href={`/what-we-offer/${offer.slug}`} onClick={closeMobileMenu}><span className="mobile-offer-icon" aria-hidden="true">{offerIcons[offer.slug]}</span>{offer.name}</Link>)}
          <Link className="mobile-cta" href="/contact" onClick={closeMobileMenu}>Get involved</Link>
        </nav>
      </details>
    </div>
  </>;
}
