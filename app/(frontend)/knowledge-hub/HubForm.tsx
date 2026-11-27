'use client';

import Form from 'next/form';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { track } from '@/lib/track';
import { LAST_RESULTS } from './DetailClient';

// The whole directory is one GET form, so search, sort and filters always travel together in the URL and work
// without JavaScript. With JavaScript: Next.js navigates client-side, sort applies at once, filter boxes apply at
// once on wide screens, and the mobile filter sheet closes on submit, on "Close" and on Escape.
export default function HubForm({ action, children }: { action: string; children: React.ReactNode }) {
  const ref = useRef<HTMLFormElement>(null);
  const sp = useSearchParams();

  // Inputs are uncontrolled; after a chip or link changes the URL, bring them back in line without remounting (keeps focus).
  useEffect(() => {
    try { sessionStorage.setItem(LAST_RESULTS, location.pathname + location.search); } catch { /* storage blocked: back links fall back to the category */ }
    for (const el of ref.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input[name], select[name]') ?? []) {
      if (el instanceof HTMLInputElement && el.type === 'checkbox') el.checked = sp.getAll(el.name).includes(el.value);
      else if (el instanceof HTMLSelectElement) el.value = sp.get(el.name) || el.options[0].value;
      else el.value = sp.get(el.name) ?? '';
    }
  }, [sp]);

  const close = (form: HTMLFormElement) => {
    const d = form.querySelector('details[open]');
    if (!d) return;
    d.removeAttribute('open');
    d.querySelector('summary')?.focus();
  };

  return <Form
    ref={ref}
    action={action}
    scroll={false}
    className="block"
    onChange={(e) => {
      const el = e.target;
      if (el instanceof HTMLSelectElement || (el instanceof HTMLInputElement && el.type === 'checkbox' && matchMedia('(min-width: 901px)').matches)) e.currentTarget.requestSubmit();
    }}
    onSubmit={(e) => e.currentTarget.querySelector('details')?.removeAttribute('open')}
    onClick={(e) => { if ((e.target as Element).closest('[data-close]')) close(e.currentTarget); }}
    onKeyDown={(e) => { if (e.key === 'Escape') close(e.currentTarget); }}
  >{children}</Form>;
}

// Counts each search and each filter used, once per results view (page 1 only, so paging is not a new search).
export function TrackDirectory({ q, empty, filters, page }: { q: string; empty: boolean; filters: string[]; page: number }) {
  const key = [q, empty, ...filters].join('|');
  const last = useRef('');
  useEffect(() => {
    if (page !== 1 || (!q && !filters.length) || last.current === key) return;
    last.current = key;
    track(...(q ? [{ m: empty ? 'search_empty' : 'search', k: q } as const] : []), ...filters.map((k) => ({ m: 'filter' as const, k })));
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps -- key holds every input
  return null;
}
