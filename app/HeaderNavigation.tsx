'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

type Offer = {
  slug: string;
  name: string;
  outcome: string;
};

export default function HeaderNavigation({ offers }: { offers: readonly Offer[] }) {
  const desktopMenuRef = useRef<HTMLDetailsElement>(null);
  const mobileMenuRef = useRef<HTMLDetailsElement>(null);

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

  const closeDesktopMenu = () => {
    if (desktopMenuRef.current) desktopMenuRef.current.open = false;
  };

  const closeMobileMenu = () => {
    if (mobileMenuRef.current) mobileMenuRef.current.open = false;
  };

  return <>
    <nav className="desktop-nav" aria-label="Primary navigation">
      <Link href="/about">About</Link>
      <details className="nav-menu" ref={desktopMenuRef}><summary>What we offer</summary><div className="nav-popover">{offers.map((offer) => <Link key={offer.slug} href={`/what-we-offer/${offer.slug}`} onClick={closeDesktopMenu}><strong>{offer.name}</strong><span>{offer.outcome}</span></Link>)}</div></details>
      <Link href="/knowledge-hub">Knowledge hub</Link>
      <span className="language" aria-label="English selected. Bahasa Indonesia is planned.">EN</span>
      <Link className="nav-action" href="/contact">Get involved</Link>
    </nav>
    <details className="mobile-menu" ref={mobileMenuRef}><summary aria-label="Open navigation">Menu</summary><nav><Link href="/about" onClick={closeMobileMenu}>About</Link><span>What we offer</span>{offers.map((offer) => <Link key={offer.slug} href={`/what-we-offer/${offer.slug}`} onClick={closeMobileMenu}>{offer.name}</Link>)}<Link href="/knowledge-hub" onClick={closeMobileMenu}>Knowledge hub</Link><Link href="/contact" onClick={closeMobileMenu}>Get involved</Link></nav></details>
  </>;
}
