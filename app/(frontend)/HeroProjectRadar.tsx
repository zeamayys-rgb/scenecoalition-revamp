'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

// x/y are % of public/images/asean.png (1672×941), placed by eye on the image's
// land. If the map image is swapped, these must be re-placed against the new one.
const projectLocations = [
  { id: 'west-sumatra', x: 21.3, y: 75 },
  { id: 'mindanao', x: 63, y: 49 },
  { id: 'kuala-lumpur', x: 23.8, y: 64.5 },
  { id: 'khao-lak', x: 18.8, y: 52 },
  { id: 'south-papua', x: 88, y: 87 },
  { id: 'yangon', x: 15, y: 32 },
  { id: 'mandalay', x: 14, y: 16 },
  { id: 'vientiane', x: 24, y: 27.5 },
  { id: 'pakse', x: 29, y: 36 },
  { id: 'phnom-penh', x: 27.5, y: 45.5 },
  { id: 'hanoi', x: 29, y: 18.5 },
  { id: 'da-nang', x: 32, y: 33 },
  { id: 'singapore', x: 28.6, y: 70 },
  { id: 'bandar-seri-begawan', x: 43.6, y: 62.4 },
  { id: 'dili', x: 65, y: 93.8 },
  { id: 'north-sumatra', x: 18, y: 63 },
  { id: 'riau', x: 23, y: 71 },
  { id: 'south-sumatra', x: 27, y: 80 },
  { id: 'west-java', x: 33, y: 91 },
  { id: 'central-java', x: 37.7, y: 92.5 },
  { id: 'east-java', x: 41.5, y: 93.5 },
] as const;


const POINT_STAGGER = 420;
// 21 points × 420ms, plus a beat before the map sweeps again.
const CYCLE_LENGTH = projectLocations.length * POINT_STAGGER + 2600;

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
  const layerRef = useRef<HTMLDivElement>(null);
  const [pointPulses, setPointPulses] = useState<Record<string, number>>({});

  /* The sequence used to be driven by 'scene:globe-cycle' / 'scene:globe-reset',
     dispatched only by RotatingGlobe — which is not mounted anywhere. So it ran
     once at mount and was already finished by the time anyone scrolled the map
     into view. It now starts when the section is visible and loops on its own. */
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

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

      timersRef.current.push(window.setTimeout(restartSequence, CYCLE_LENGTH));
    };

    // Only run while the map is on screen — no timers burning in a background tab.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) restartSequence();
      else clearTimers();
    }, { threshold: 0.1 });

    observer.observe(layer);

    return () => {
      observer.disconnect();
      clearTimers();
    };
  }, []);

  return <div className="hero-radar-layer" ref={layerRef} aria-hidden="true"><div className="hero-radar-map">
    {projectLocations.map(location => pointPulses[location.id] ? <span
      className="project-radar"
      key={location.id}
      style={{ '--radar-x': `${location.x}%`, '--radar-y': `${location.y}%` } as CSSProperties}
    ><span className="radar-core" /><span className="radar-pulse" key={`${location.id}-${pointPulses[location.id]}`} /></span> : null)}
  </div></div>;
}
