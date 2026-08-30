'use client';

import { useEffect, useRef, useState } from 'react';

type ImpactFigure = {
  target: number;
  label: string;
  format?: 'hectares';
};

const ANIMATION_DURATION = 650;
const STAGGER_DELAY = 200;

function formatValue(value: number, format?: ImpactFigure['format']) {
  if (format === 'hectares') return `${Math.round(value).toLocaleString('id-ID')} ha`;
  return String(Math.round(value));
}

function AnimatedCounter({ figure, index, active }: { figure: ImpactFigure; index: number; active: boolean }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(figure.target);
      return;
    }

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
    <span aria-label={finalValue} data-counter-active={active} style={{ minWidth: `min(${finalValue.length}ch, 100%)` }}>{formatValue(value, figure.format)}</span>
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
