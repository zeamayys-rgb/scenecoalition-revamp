'use client';

import { useEffect, useRef, useState } from 'react';

type ImpactFigure = {
  target: number;
  label: string;
  format?: 'hectares';
};

// Digit reels, as on nbstool.scenecoalition.org: each digit is a column of
// 0-9 that rolls to its place. The roll itself is CSS (.count-reel in
// globals.css), started by data-counter-sequence="running" on the grid, so the
// server, no-JS visitors and reduced-motion visitors all get the real figure.
const REEL_TURNS = 3; // full 0-9 turns before the digit lands
const REEL = Array.from({ length: (REEL_TURNS + 1) * 10 }, (_, i) => i % 10).join('\n');
const COUNTER_STAGGER = 0.08; // seconds between counters, and between digits
const REEL_DELAY = 0.15;

// One locale for the whole row. The page is lang="en", so 'id-ID' was printing
// 9.422.953 next to an unseparated 2310 — two number formats in five figures.
function formatValue(value: number, format?: ImpactFigure['format']) {
  const n = Math.round(value).toLocaleString('en-GB');
  return format === 'hectares' ? `${n} ha` : n;
}

function AnimatedCounter({ figure, index }: { figure: ImpactFigure; index: number }) {
  const finalValue = formatValue(figure.target, figure.format);
  let digitIndex = 0;
  return <div>
    <span className="sr-only">{finalValue}</span>
    <span className="count-reels" aria-hidden="true">
      {[...finalValue].map((char, i) => {
        if (char < '0' || char > '9') return <span key={i}>{char}</span>;
        const landing = ((REEL_TURNS * 10 + Number(char)) / ((REEL_TURNS + 1) * 10)) * 100;
        const delay = REEL_DELAY + (index + digitIndex++) * COUNTER_STAGGER;
        return <span key={i} className="count-reel">
          <span style={{ transform: `translateY(-${landing}%)`, animationDelay: `${delay}s` }}>{REEL}</span>
        </span>;
      })}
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
    {figures.map((figure, index) => <AnimatedCounter key={figure.label} figure={figure} index={index} />)}
  </div>;
}
