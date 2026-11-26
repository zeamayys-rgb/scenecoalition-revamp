'use client';

import { useEffect, useRef, useState } from 'react';

type ImpactFigure = {
  target: number;
  label: string;
  format?: 'hectares';
};

const ANIMATION_DURATION = 900;
const STAGGER_DELAY = 140;

// One locale for the whole row. The page is lang="en", so 'id-ID' was printing
// 9.422.953 next to an unseparated 2310 — two number formats in five figures.
function formatValue(value: number, format?: ImpactFigure['format']) {
  const n = Math.round(value).toLocaleString('en-GB');
  return format === 'hectares' ? `${n} ha` : n;
}

function AnimatedCounter({ figure, index, active }: { figure: ImpactFigure; index: number; active: boolean }) {
  // null until the animation takes over, so the server renders the real figure.
  // Seeding 0 meant no-JS visitors read "0 projects supported" permanently.
  const [value, setValue] = useState<number | null>(null);

  useEffect(() => {
    if (!active) return;

    // Under reduced motion there is nothing to do: value stays null and the
    // span below renders the real figure.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    let startTime = 0;
    const timeout = window.setTimeout(() => {
      const tick = (time: number) => {
        if (!startTime) startTime = time;
        const progress = Math.min((time - startTime) / ANIMATION_DURATION, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(figure.target * eased);
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, index * STAGGER_DELAY);

    return () => {
      window.clearTimeout(timeout);
      cancelAnimationFrame(frame);
    };
  }, [active, figure.target, index]);

  const finalValue = formatValue(figure.target, figure.format);
  return <div>
    {/* The hidden copy of the final figure fixes the box width, so the
        max-content column never resizes while the digits count up. */}
    <span className="count-stack">
      <span className="sr-only">{finalValue}</span>
      <span aria-hidden="true">{finalValue}</span>
      <span aria-hidden="true">{value === null ? finalValue : formatValue(value, figure.format)}</span>
    </span>
    <p>{figure.label}</p>
  </div>;
}

export default function ImpactCounters({ figures }: { figures: readonly ImpactFigure[] }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setActive(true);
      observer.disconnect();
    }, { threshold: 0.25 });

    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  return <div className="counter-grid" ref={gridRef} data-counter-sequence={active ? 'running' : 'waiting'}>
    {figures.map((figure, index) => <AnimatedCounter key={figure.label} figure={figure} index={index} active={active} />)}
  </div>;
}
