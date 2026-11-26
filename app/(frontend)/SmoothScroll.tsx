'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/* ponytail: autoRaf + anchors let Lenis own its own frame loop and the
   in-page "#start-with-what-you-need" jump, so there is nothing to wire here.
   Lenis drives the real window scroll, so window.scrollY listeners
   (HeaderNavigation) and every IntersectionObserver keep working untouched. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);

  return null;
}
