'use client';

// A product's mark in /about's "How we help" rows, played as a Lottie while its row link is hovered
// or focused. The files are built by scripts/logo-lottie.mjs (change the motion there and run it, never
// edit the JSON), except logo-tool.json, the official NbS Tool icon Lottie. A file with a `hover` marker
// plays that segment and rests on its first frame (the official files keep an intro before it); a file
// without one plays whole and rests on frame 0. Every cycle ends on the rest pose, so leaving mid-cycle lets it finish and
// settle. The rest pose is also an SVG poster, which is all anyone sees without scripting or with
// reduced motion.

import { useEffect, useRef } from 'react';
import type { AnimationItem } from 'lottie-web';

export default function LogoMotion({ slug }: { slug: string }) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    const link = el?.closest('a');
    if (!el || !link || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let anim: AnimationItem | undefined;
    let hovering = false, disposed = false;
    let cycle: [number, number] = [0, 0];
    const play = () => { if (anim?.isPaused) anim.playSegments(cycle, true); };

    // Load the player a little before the row arrives, so the first hover plays at once.
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      const { default: lottie } = await import('lottie-web/build/player/lottie_light');
      if (disposed) return;
      anim = lottie.loadAnimation({ container: el, renderer: 'svg', loop: false, autoplay: false, path: `/lottie/logo-${slug}.json` });
      anim.addEventListener('DOMLoaded', () => {
        // lottie-web parses markers at runtime but its types omit them.
        const { markers } = anim as unknown as { markers: { time: number; duration: number; payload?: { name?: string } }[] };
        const hover = markers.find(m => m.payload?.name === 'hover');
        cycle = hover ? [hover.time, hover.time + hover.duration] : [0, anim!.totalFrames];
        anim!.goToAndStop(cycle[0], true);
        el.dataset.ready = '';
        if (hovering) play();
      });
      anim.addEventListener('complete', () => { if (hovering) anim!.playSegments(cycle, true); });
    }, { rootMargin: '300px 0px' });

    const enter = () => { hovering = true; if (el.dataset.ready !== undefined) play(); };
    const leave = () => { hovering = false; };

    near.observe(el);
    link.addEventListener('mouseenter', enter);
    link.addEventListener('mouseleave', leave);
    link.addEventListener('focus', enter);
    link.addEventListener('blur', leave);
    return () => {
      disposed = true;
      near.disconnect();
      link.removeEventListener('mouseenter', enter);
      link.removeEventListener('mouseleave', leave);
      link.removeEventListener('focus', enter);
      link.removeEventListener('blur', leave);
      anim?.destroy();
      delete el.dataset.ready;
    };
  }, [slug]);

  // Decorative: the product name sits beside it in the same link.
  return <span ref={root} className="logo-motion" style={{ backgroundImage: `url(/lottie/logo-${slug}.svg)` }} aria-hidden="true" />;
}
