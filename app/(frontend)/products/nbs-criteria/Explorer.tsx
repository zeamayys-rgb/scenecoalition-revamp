'use client';

import type { ReactNode } from 'react';
import { parseSelection, toQuery } from '@/lib/nbs-criteria';
import type { ArcId } from '@/lib/nbs-criteria';

// A link from the primer into the explorer. It puts the selection in the URL (the explorer reads it from there),
// then moves the view and the keyboard focus to the explorer. Without JavaScript it is a plain link to the same view.
export function SelectLink({ criterion, arc, className, children }: { criterion?: number; arc?: ArcId; className?: string; children: ReactNode }) {
  return <a
    className={className}
    href={`${toQuery(parseSelection(criterion ? String(criterion) : null, arc))}#explorer`}
    onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // new tab or window: leave it to the browser
      event.preventDefault();
      const now = new URLSearchParams(window.location.search);
      // An arc link keeps the sub-criterion the visitor is on, unless that one has no table for the arc.
      const kept = parseSelection(criterion ? String(criterion) : now.get('c'), arc ?? now.get('arc'));
      const next = arc && kept.arc !== arc ? parseSelection(null, arc) : kept;
      window.history.pushState(null, '', toQuery(next));
      const explorer = document.getElementById('explorer');
      explorer?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      explorer?.focus({ preventScroll: true });
    }}
  >{children}</a>;
}
