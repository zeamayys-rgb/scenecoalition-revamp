'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { CloudSun, Leaf, Users } from 'lucide-react';
import HeroBackgroundVideo from './HeroBackgroundVideo';

const pillars = [
  { key: 'nature', Icon: Leaf },
  { key: 'people', Icon: Users },
  { key: 'climate', Icon: CloudSun },
] as const;

type Pillar = (typeof pillars)[number]['key'];

function Word({ pillar, onActive }: { pillar: (typeof pillars)[number]; onActive: (k: Pillar | null) => void }) {
  const { key, Icon } = pillar;
  return <span
    className={`hero-word hero-word-${key}`}
    tabIndex={0}
    onMouseEnter={() => onActive(key)}
    onMouseLeave={() => onActive(null)}
    onFocus={() => onActive(key)}
    onBlur={() => onActive(null)}
  ><Icon aria-hidden="true" strokeWidth={2.25} />{key}</span>;
}

export default function HeroHome() {
  const [active, setActive] = useState<Pillar | null>(null);
  const [replayToken, setReplayToken] = useState(0);
  const [nature, people, climate] = pillars;

  // Leaving a word reveals the video again — replay it from the start.
  const onActive = (key: Pillar | null) => {
    if (key === null && active !== null) setReplayToken(token => token + 1);
    setActive(key);
  };

  return <section className="hero-home" data-active={active ?? undefined}>
    <HeroBackgroundVideo replayToken={replayToken} />
    {pillars.map(({ key }) => <Image
      key={key}
      className={`hero-pillar-bg${active === key ? ' is-active' : ''}`}
      src={`/images/hero-${key}.jpg`}
      alt=""
      fill
      sizes="100vw"
    />)}
    <div className="hero-wash" />
    <div className="hero-content">
      <h1><span className="hero-line">Create meaningful benefits for</span> <span className="hero-line"><Word pillar={nature} onActive={onActive} /> <Word pillar={people} onActive={onActive} /> and <Word pillar={climate} onActive={onActive} /></span></h1>
      <div className="hero-sub">
        <p>We deliver tangible, net-positive impacts across Southeast Asia by supporting frontline organizations in scoping project areas, assessing technical capacity, and showcasing their initiatives to potential investors.</p>
        <Link className="button button-light" href="#start-with-what-you-need">Start Making Impact</Link>
      </div>
    </div>
  </section>;
}
