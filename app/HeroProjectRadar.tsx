'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

const projectLocations = [
  { id: 'west-sumatra', x: 21, y: 69 },
  { id: 'mindanao', x: 61, y: 49 },
  { id: 'kuala-lumpur', x: 27, y: 58 },
  { id: 'khao-lak', x: 21, y: 43 },
  { id: 'south-papua', x: 88, y: 79 },
  { id: 'yangon', x: 20, y: 35 },
  { id: 'mandalay', x: 20, y: 27 },
  { id: 'vientiane', x: 27, y: 35 },
  { id: 'pakse', x: 29, y: 42 },
  { id: 'phnom-penh', x: 31, y: 46 },
  { id: 'hanoi', x: 34, y: 28 },
  { id: 'da-nang', x: 35, y: 39 },
  { id: 'singapore', x: 30, y: 63 },
  { id: 'bandar-seri-begawan', x: 43, y: 60 },
  { id: 'dili', x: 70, y: 88 },
  { id: 'north-sumatra', x: 17, y: 59 },
  { id: 'riau', x: 23, y: 64 },
  { id: 'south-sumatra', x: 25, y: 75 },
  { id: 'west-java', x: 33, y: 84 },
  { id: 'central-java', x: 39, y: 87 },
  { id: 'east-java', x: 45, y: 88 },
] as const;

type ProjectLocation = (typeof projectLocations)[number];

const POINT_STAGGER = 420;

function shuffledLocations() {
  const locations = [...projectLocations];
  for (let index = locations.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [locations[index], locations[randomIndex]] = [locations[randomIndex], locations[index]];
  }
  return locations;
}

export default function HeroProjectRadar() {
  const cycleRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const [pointPulses, setPointPulses] = useState<Record<string, number>>({});

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const clearTimers = () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };

    const restartSequence = () => {
      clearTimers();
      const cycle = ++cycleRef.current;
      const locations = shuffledLocations();

      if (reduceMotion) {
        setPointPulses(Object.fromEntries(locations.map(location => [location.id, cycle])));
        return;
      }

      locations.forEach((location, index) => {
        const timer = window.setTimeout(() => {
          setPointPulses(current => ({ ...current, [location.id]: cycle }));
        }, index * POINT_STAGGER);
        timersRef.current.push(timer);
      });
    };

    restartSequence();
    window.addEventListener('scene:globe-cycle', restartSequence);
    window.addEventListener('scene:globe-reset', restartSequence);

    return () => {
      clearTimers();
      window.removeEventListener('scene:globe-cycle', restartSequence);
      window.removeEventListener('scene:globe-reset', restartSequence);
    };
  }, []);

  return <div className="hero-radar-layer" aria-hidden="true">
    {projectLocations.map(location => pointPulses[location.id] ? <span
      className="project-radar"
      key={location.id}
      style={{ '--radar-x': `${location.x}%`, '--radar-y': `${location.y}%` } as CSSProperties}
    ><span className="radar-core" /><span className="radar-pulse" key={`${location.id}-${pointPulses[location.id]}`} /></span> : null)}
  </div>;
}
