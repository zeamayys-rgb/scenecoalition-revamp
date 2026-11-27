'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState, useSyncExternalStore } from 'react';

// Small client pieces of the detail pages. Each one works as a plain link or image without JavaScript.

export const LAST_RESULTS = 'hub:last-results'; // written by HubForm whenever the directory URL changes

const noop = () => () => {};
const readLast = () => { try { return sessionStorage.getItem(LAST_RESULTS); } catch { return null; } }; // storage blocked: keep the category link

// Returns to the visitor's last filtered view in this tab (brief 4.3); falls back to the category.
export function BackLink({ href, label }: { href: string; label: string }) {
  const last = useSyncExternalStore(noop, readLast, () => null); // null on the server, so the category link renders first
  return <Link href={last ?? href} className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline">
    <span aria-hidden="true">←</span>{last ? 'Back to your results' : label}
  </Link>;
}

export function CopyLink({ className }: { className: string }) {
  const [copied, setCopied] = useState(false);
  return <>
    <button type="button" className={className} onClick={async () => {
      try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* clipboard blocked */ }
    }}>{copied ? 'Link copied' : 'Copy link'}</button>
    <span role="status" className="sr-only">{copied ? 'Link copied' : ''}</span>
  </>;
}

export type Photo = { thumb: string; full: string; alt: string; caption?: string | null; credit?: string | null; width: number; height: number };

const credit = (p: Photo) => [p.caption, p.credit].filter(Boolean).join(' · ');

// Album grid with a keyboard-operable lightbox (native <dialog>: Escape closes, focus returns to the photo last viewed).
// Without JavaScript each photo links to the full-size file.
export function Gallery({ photos }: { photos: Photo[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLUListElement>(null);
  const [i, setI] = useState(0);
  const go = (n: number) => setI((n + photos.length) % photos.length);
  const p = photos[i];
  const nav = 'button button-light min-h-10 px-4';
  return <>
    <ul ref={grid} className="m-0 grid list-none grid-cols-2 gap-4 p-0 lg:grid-cols-3">
      {photos.map((ph, n) => <li key={ph.full}>
        <figure className="m-0 flex flex-col gap-2">
          <a href={ph.full} className="relative block aspect-[4/3] overflow-hidden rounded-card bg-surface-3 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-spring"
            onClick={(e) => { e.preventDefault(); setI(n); dialog.current?.showModal(); }}>
            <Image src={ph.thumb} alt={ph.alt} fill sizes="(max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 hover:scale-[1.025]" />
            <span className="sr-only">, open larger (photo {n + 1} of {photos.length})</span>
          </a>
          {credit(ph) && <figcaption className="text-xs text-muted-foreground">{credit(ph)}</figcaption>}
        </figure>
      </li>)}
    </ul>
    <dialog ref={dialog} aria-label={`Photo ${i + 1} of ${photos.length}`}
      className="m-auto h-dvh max-h-none w-dvw max-w-none bg-forest p-0 text-on-dark backdrop:bg-forest"
      onClose={() => grid.current?.querySelectorAll('a')[i]?.focus()} // back to the photo last viewed, not the one first opened
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); }}>
      {p && <div className="flex h-full flex-col gap-4 p-4 md:p-8">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-on-dark-muted">{i + 1} / {photos.length}</span>
          <button type="button" className={nav} autoFocus onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <figure className="m-0 flex min-h-0 flex-1 flex-col gap-3">
          <div className="relative min-h-0 flex-1"><Image src={p.full} alt={p.alt} fill sizes="100vw" className="object-contain" /></div>
          {credit(p) && <figcaption className="text-center text-sm text-on-dark-muted">{credit(p)}</figcaption>}
        </figure>
        {photos.length > 1 && <div className="flex justify-center gap-3">
          <button type="button" className={nav} onClick={() => go(i - 1)}>Previous</button>
          <button type="button" className={nav} onClick={() => go(i + 1)}>Next</button>
        </div>}
      </div>}
    </dialog>
  </>;
}
