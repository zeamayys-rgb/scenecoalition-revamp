'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ApprovalSlot } from '../components';
import { resources } from './resources';

const filters = ['All', 'Stories', 'Articles', 'Events', 'Technical notes'] as const;
type Filter = (typeof filters)[number];


export default function KnowledgeHubContent() {
  const [activeFilter, setActiveFilter] = useState<Filter>('All');
  const visibleResources = activeFilter === 'All'
    ? resources
    : resources.filter((resource) => resource.type === activeFilter);

  return <>
    <div className="hub-toolbar">
      <div><span className="hub-eyebrow">Planned coverage</span><h2>Knowledge Hub</h2></div>
      <div role="group" aria-label="Filter knowledge hub content">
        {filters.map((filter) => <button key={filter} className={activeFilter === filter ? 'active' : undefined} aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)}>{filter}</button>)}
      </div>
    </div>
    <div className="hub-summary" aria-live="polite"><strong>{visibleResources.length}</strong><span>{activeFilter === 'All' ? 'planned pieces across every topic' : `planned ${activeFilter.toLowerCase()}`}</span></div>
    <ApprovalSlot title="Knowledge Hub content" detail="Every card below describes coverage the coalition intends to publish — none of it is written yet, and each one links to the related offer page. Confirm which pieces are real, who authors them and when they can go live." />
    <div className="hub-grid">
      {visibleResources.map((resource) => <article className="hub-card" key={resource.title}>
        <div className="hub-card-media"><Image src={resource.image} alt="" fill sizes="(max-width: 700px) 100vw, 50vw" /></div>
        <div className="hub-card-copy"><div className="hub-card-meta"><span>{resource.type}</span><span>Planned · {resource.label}</span></div><h3>{resource.title}</h3><p>{resource.summary}</p><footer><span>{resource.audience}</span><Link href={resource.href}>{resource.related}<span aria-hidden="true"> ↗</span></Link></footer></div>
      </article>)}
    </div>
  </>;
}
