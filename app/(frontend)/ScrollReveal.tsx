'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/* ponytail: IntersectionObserver + CSS transitions cover every reveal here.
   GSAP stays reserved for the globe; no smooth-scroll library is needed.
   Keep this list in sync with the .reveal-target selector in globals.css. */
export const REVEAL_SELECTOR = '.section-heading>*,.gap-intro>*,.facts article,.finance-gap,.offer-list>a,.story-copy>*,.photo-slot,.supporters-copy>*,.supporter-logos li,.fork>div>*,.fork-links a';

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach(el => el.classList.add('is-in'));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      // Siblings crossing the line together enter one after another.
      entries.filter(entry => entry.isIntersecting).forEach((entry, index) => {
        const el = entry.target as HTMLElement;
        el.style.transitionDelay = `${Math.min(index * 80, 480)}ms`;
        el.classList.add('is-in');
        observer.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    targets.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
