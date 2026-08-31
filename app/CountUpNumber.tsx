'use client';

import { useEffect, useRef, useState } from 'react';

const DURATION = 900;
const STAGGER_DELAY = 140;

/* Counts the numeric part of a fact up from zero when the row scrolls in,
   keeping any prefix or suffix ("~", "%", "m") fixed. Matches the easing and
   stagger of ImpactCounters so both figure rows on the page read the same. */
export default function CountUpNumber({ value, index = 0 }: { value: string; index?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  // null until the row scrolls in, so the server renders the real figure.
  const [count, setCount] = useState<number | null>(null);

  const match = value.match(/^(\D*)(\d+)(.*)$/);

  useEffect(() => {
    const el = ref.current;
    // Re-parse here: a match array is a fresh object each render, so it can
    // never be an effect dependency without restarting the count forever.
    const target = Number(value.match(/^\D*(\d+)/)?.[1]);
    if (!el || Number.isNaN(target) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    let timeout = 0;
    let startTime = 0;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      timeout = window.setTimeout(() => {
        const tick = (time: number) => {
          if (!startTime) startTime = time;
          const progress = Math.min((time - startTime) / DURATION, 1);
          setCount(Math.round(target * (1 - Math.pow(1 - progress, 3))));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      }, index * STAGGER_DELAY);
    }, { threshold: 0.5 });

    observer.observe(el);
    return () => { observer.disconnect(); window.clearTimeout(timeout); cancelAnimationFrame(frame); };
  }, [value, index]);

  if (!match) return <>{value}</>;
  const [, prefix, , suffix] = match;

  return <span
    ref={ref}
    style={{ display: 'inline-block', minWidth: `min(${value.length}ch, 100%)`, fontVariantNumeric: 'tabular-nums' }}
  >
    <span aria-hidden="true">{count === null ? value : `${prefix}${count}${suffix}`}</span>
    <span className="sr-only">{value}</span>
  </span>;
}
