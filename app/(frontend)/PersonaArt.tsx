'use client';

// Isometric illustrations for the three audience paths (AudienceFork), played as Lottie files.
// The scenes are built by scripts/persona-lottie.mjs: change them there and run it, never edit the JSON.
//
// Each file has two parts. Frames 0–INTRO build the scene, played once as the card scrolls in.
// INTRO–END is a 4s loop played while the card is hovered or focused; it finishes its cycle on
// leave, so the scene always comes to rest. The rest frame is also an SVG poster, which is all
// anyone sees without scripting or with reduced motion.

import { useEffect, useRef } from 'react';
import type { AnimationItem } from 'lottie-web';

const INTRO = 72, END = 312;
const STAGGER_MS = 120;
const LATE_MS = 600; // about when ScrollReveal's fade-in has made the card readable

type Scene = 'place' | 'pipeline' | 'standards';

// Decorative: the card heading states the persona. `product` is the offer the card leads to.
export default function PersonaArt({ type, product }: { type: Scene; product: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const link = el?.closest('a');
    const stage = el?.querySelector<HTMLElement>('.fork-lottie');
    if (!el || !link || !stage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let anim: AnimationItem | undefined;
    let seenAt = 0, played = false, hovering = false, disposed = false, timer = 0;
    const delay = [...link.parentElement!.children].indexOf(link) * STAGGER_MS;

    const loop = () => anim?.playSegments([INTRO, END], true);
    const intro = (wait: number) => { played = true; timer = window.setTimeout(() => anim?.playSegments([0, INTRO], true), wait); };

    // Load the player a little before the card arrives, so the intro can start from frame 0.
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      const { default: lottie } = await import('lottie-web/build/player/lottie_light');
      if (disposed) return;
      anim = lottie.loadAnimation({ container: stage, renderer: 'svg', loop: false, autoplay: false, path: `/lottie/${type}.json` });
      anim.addEventListener('DOMLoaded', () => {
        // Arrived late, with the card on screen and already faded in: skip the intro rather than rebuild a visible scene.
        const late = seenAt > 0 && performance.now() - seenAt > LATE_MS;
        anim!.goToAndStop(late ? INTRO : 0, true);
        played = late;
        el.dataset.ready = '';
        if (seenAt && !late) intro(0);
      });
      // Every cycle ends on the rest frame; keep looping only while the card is hovered or focused.
      anim.addEventListener('complete', () => { if (hovering) loop(); });
    }, { rootMargin: '300px 0px' });

    // Same line as ScrollReveal, so the scene builds as its card fades in.
    const inView = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      inView.disconnect();
      seenAt = performance.now();
      if (anim && !played && el.dataset.ready !== undefined) intro(delay);
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    const enter = () => {
      hovering = true;
      if (anim?.isPaused && el.dataset.ready !== undefined) { if (played) loop(); else intro(0); }
    };
    const leave = () => { hovering = false; };

    near.observe(el);
    inView.observe(el);
    link.addEventListener('mouseenter', enter);
    link.addEventListener('mouseleave', leave);
    link.addEventListener('focus', enter);
    link.addEventListener('blur', leave);
    return () => {
      disposed = true;
      clearTimeout(timer);
      near.disconnect();
      inView.disconnect();
      link.removeEventListener('mouseenter', enter);
      link.removeEventListener('mouseleave', leave);
      link.removeEventListener('focus', enter);
      link.removeEventListener('blur', leave);
      anim?.destroy();
      delete el.dataset.ready;
    };
  }, [type]);

  return <div className="fork-art" ref={root}>
    <div className="fork-lottie" style={{ backgroundImage: `url(/lottie/${type}.svg)` }} aria-hidden="true" />
    {/* ponytail: name badge stands in for the official product logo; swap for an <Image> once the logo files are supplied. */}
    <span className="fork-product" aria-hidden="true">{product}</span>
  </div>;
}
