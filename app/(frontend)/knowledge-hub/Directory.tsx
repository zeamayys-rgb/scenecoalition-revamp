import Image from 'next/image';
import Link from 'next/link';
import type { Item, Topic } from '@/payload-types';
import { type DirectoryData, type Facet, FACETS, hrefOf, hubHref, type Params } from '@/lib/hub';
import HubForm, { TrackDirectory } from './HubForm';
import { Card, EventRow, MediaTile, PublicationRow, ResourceRow } from './views';

// The one directory used by the hub index and every category page (brief 4.2). Server-rendered; works without JavaScript.

const FACET_LABEL: Record<Facet, string> = { type: 'Type', topic: 'Topic', country: 'Country', year: 'Year', format: 'File format', lang: 'Language' };

type Option = { value: string; label: string; count: number; group?: string };

function options(d: DirectoryData, f: Facet): Option[] {
  const c = d.counts[f];
  const named = (list: { slug: string; name: string }[]) => list.map((x) => ({ value: x.slug, label: x.name }));
  const base: { value: string; label: string; group?: string }[] =
    f === 'type' ? d.types.map((t) => ({ value: t.slug, label: t.name, group: d.tx.categoryOf(t.id)?.name }))
    : f === 'topic' ? named(d.tx.topics)
    : f === 'country' ? named(d.tx.countries)
    : f === 'lang' ? named(d.tx.languages)
    : f === 'format' ? ['pdf', 'docx'].map((v) => ({ value: v, label: v.toUpperCase() }))
    : [...c.keys()].sort().reverse().map((v) => ({ value: v, label: v }));
  // Keep a ticked value even at zero, so it can be unticked.
  return base.map((o) => ({ ...o, count: c.get(o.value) ?? 0 })).filter((o) => o.count > 0 || d.selected[f].includes(o.value));
}

// A filter shows only when it can narrow the list (plan 3.1): Language stays hidden while everything is English.
const visible = (d: DirectoryData, f: Facet, opts: Option[]) =>
  d.selected[f].length > 0 || (f !== 'format' || d.layout === 'publications') && (opts.length > 1 || opts.some((o) => o.count < d.total));

function FilterPanel({ d, path, facets }: { d: DirectoryData; path: string; facets: [Facet, Option[]][] }) {
  const n = FACETS.reduce((s, f) => s + d.selected[f].length, 0);
  return <details className="hub-filters">
    <summary className="button button-secondary w-full cursor-pointer list-none [&::-webkit-details-marker]:hidden">Filters{n ? ` (${n} on)` : ''}</summary>
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="m-0 p-0 text-2xl">Filters</h2>
        <button type="button" data-close className="button button-secondary">Close</button>
      </div>
      {facets.length === 0 && <p className="m-0 text-sm text-muted-foreground">Nothing to filter in this list yet.</p>}
      {facets.map(([f, opts]) => <fieldset key={f} className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 p-0 text-sm font-semibold">{FACET_LABEL[f]}</legend>
        {opts.map((o, i) => <div key={o.value}>
          {f === 'type' && new Set(opts.map((x) => x.group)).size > 1 && o.group !== opts[i - 1]?.group &&<p className="mb-1 mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{o.group}</p>}
          <label className="group -mx-2 flex cursor-pointer items-center gap-3 px-2 py-1.5 text-sm font-normal transition-colors hover:bg-primary-tint hover:text-primary-deep has-[:checked]:font-semibold has-[:checked]:text-primary-deep has-[:focus-visible]:bg-primary-tint has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary">
            <input type="checkbox" name={f} value={o.value} defaultChecked={d.selected[f].includes(o.value)} className="m-0 size-4 shrink-0 p-0 accent-primary" />
            <span className="flex-1">{o.label}</span>
            <span className="text-xs text-muted-foreground transition-colors group-hover:text-primary-deep"><span className="sr-only">(</span>{o.count}<span className="sr-only"> items)</span></span>
          </label>
        </div>)}
      </fieldset>)}
      <div className="sticky bottom-0 flex gap-3 border-t border-line bg-surface py-4">
        <button type="submit" className="button button-primary flex-1">Show results</button>
        {n > 0 && <Link href={hubHref(path, { q: d.q })} className="button button-secondary">Clear filters</Link>}
      </div>
    </div>
  </details>;
}

function Chips({ d, path, params, facets }: { d: DirectoryData; path: string; params: Params; facets: [Facet, Option[]][] }) {
  const label = (f: Facet, v: string) => facets.find(([x]) => x === f)?.[1].find((o) => o.value === v)?.label ?? v;
  const chip = 'inline-flex min-h-8 items-center gap-2 rounded-control border border-line bg-surface px-3 text-sm hover:border-primary hover:text-primary';
  if (!d.active) return null;
  return <ul className="m-0 flex list-none flex-wrap items-center gap-2 p-0" aria-label="Active search and filters">
    {d.q && <li><Link className={chip} href={hubHref(path, { ...params, q: undefined, page: undefined })}>Search: “{d.q}”<span aria-hidden="true">×</span><span className="sr-only">, remove</span></Link></li>}
    {FACETS.flatMap((f) => d.selected[f].map((v) => <li key={f + v}>
      <Link className={chip} href={hubHref(path, { ...params, [f]: d.selected[f].filter((x) => x !== v), page: undefined })}>
        <span className="text-muted-foreground">{FACET_LABEL[f]}:</span> {label(f, v)}<span aria-hidden="true">×</span><span className="sr-only">, remove</span>
      </Link>
    </li>))}
    <li><Link href={path} className="text-sm font-semibold text-primary underline underline-offset-4">Clear all</Link></li>
  </ul>;
}

function Results({ d, items, tagHref }: { d: DirectoryData; items: Item[]; tagHref: (t: Topic) => string }) {
  const href = (i: Item) => hrefOf(i, d.tx);
  const list = 'grid gap-px border border-line bg-line';
  switch (d.layout) {
    case 'media': return <div className={`${list} grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4`}>{items.map((i) => <MediaTile key={i.id} item={i} href={href(i)} />)}</div>;
    case 'publications': return <div className={list}>{items.map((i) => <PublicationRow key={i.id} item={i} href={href(i)} />)}</div>;
    case 'events': return <div className={list}>{items.map((i) => <EventRow key={i.id} item={i} href={href(i)} />)}</div>;
    case 'rows': return <div className={list}>{items.map((i) => <ResourceRow key={i.id} item={i} href={href(i)} />)}</div>;
    default: return <div className={`${list} sm:grid-cols-2 xl:grid-cols-3`}>{items.map((i) => <Card key={i.id} item={i} href={href(i)} tagHref={tagHref} />)}</div>;
  }
}

function Pagination({ d, path, params }: { d: DirectoryData; path: string; params: Params }) {
  if (d.totalPages <= 1) return null;
  const pages = [...Array(d.totalPages).keys()].map((i) => i + 1).filter((p) => p === 1 || p === d.totalPages || Math.abs(p - d.page) <= 2);
  const to = (p: number) => hubHref(path, params, { page: p > 1 ? String(p) : undefined });
  const cell = 'inline-grid min-h-10 min-w-10 place-items-center rounded-control border border-line bg-surface px-3 text-sm';
  return <nav aria-label="Pages" className="mt-8">
    <ul className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
      {d.page > 1 && <li><Link className={cell} href={to(d.page - 1)} rel="prev">Previous</Link></li>}
      {pages.map((p, i) => <li key={p} className="contents">
        {i > 0 && p - pages[i - 1] > 1 && <span aria-hidden="true" className="px-1 text-muted-foreground">…</span>}
        <Link className={`${cell} ${p === d.page ? 'border-primary bg-primary text-surface' : 'hover:border-primary'}`} href={to(p)} aria-current={p === d.page ? 'page' : undefined}>
          <span className="sr-only">Page </span>{p}
        </Link>
      </li>)}
      {d.page < d.totalPages && <li><Link className={cell} href={to(d.page + 1)} rel="next">Next</Link></li>}
    </ul>
  </nav>;
}

function Empty({ d, path }: { d: DirectoryData; path: string }) {
  const inCategory = path !== '/knowledge-hub';
  const filtered = FACETS.some((f) => d.selected[f].length);
  return <div className="max-w-[42em] py-16">
    <h2 className="mb-4 p-0 text-3xl">{d.active ? `Nothing matches${d.q ? ` “${d.q}”` : ''}${filtered ? ' with these filters' : ''}.` : 'Nothing is published here yet.'}</h2>
    {d.active && <ul className="m-0 flex flex-col gap-2 pl-5 text-sm text-muted-foreground">
      {filtered && d.baseTotal > 0 && <li><Link className="font-semibold text-primary underline underline-offset-4" href={hubHref(path, { q: d.q })}>Clear the filters</Link> to see {d.baseTotal} {d.baseTotal === 1 ? 'item' : 'items'}{d.q ? ` for “${d.q}”` : ''}.</li>}
      {d.q && <li>Check the spelling, or try fewer or more general words, such as “carbon” instead of “carbon credit verification”.</li>}
      {d.q && inCategory && <li><Link className="font-semibold text-primary underline underline-offset-4" href={hubHref('/knowledge-hub', { q: d.q })}>Search the whole Knowledge Hub</Link> instead of this category.</li>}
      <li>Or browse by category: {d.tx.categories.map((c, i) => <span key={c.id}>{i > 0 && ', '}<Link className="text-primary underline underline-offset-4" href={`/knowledge-hub/${c.slug}`}>{c.name}</Link></span>)}.</li>
    </ul>}
  </div>;
}

export default function Directory({ d, path, params, title, intro, crumb, children }: {
  d: DirectoryData; path: string; params: Params; title: string; intro: string; crumb?: boolean; children?: React.ReactNode;
}) {
  const facets = FACETS.map((f) => [f, options(d, f)] as [Facet, Option[]]).filter(([f, o]) => visible(d, f, o));
  const tagHref = (t: Topic) => hubHref('/knowledge-hub', { topic: t.slug });
  const empty = d.total === 0;
  return <HubForm action={path}>
    {/* Open image: the photo has no frame and runs to the top, right and bottom edges of the header. Hidden on phones so search stays near the top. */}
    <header className="relative grid border-b border-line bg-surface md:grid-cols-[minmax(0,1fr)_minmax(280px,38%)]">
      <div className="relative z-10 px-[var(--pad-x)] pb-10 pt-12">
      {crumb && <Link href="/knowledge-hub" className="mb-4 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">Knowledge Hub</Link>}
      <h1 className="m-0 mb-3 max-w-none font-display text-h1 font-semibold leading-[.92] tracking-tight">{title}</h1>
      <p className="m-0 mb-6 max-w-[60ch] text-lead text-muted-foreground">{intro}</p>
      <div role="search" className="flex max-w-[720px] gap-2">
        <label htmlFor="hub-q" className="sr-only">Search {title}</label>
        <input id="hub-q" type="search" name="q" defaultValue={d.q} placeholder="Search titles, summaries, text, topics and file names" className="m-0 min-w-0 flex-1" />
        <button type="submit" className="button button-primary">Search</button>
      </div>
      </div>
      {/* Photo from the NbS Criteria v1.0 PDF, "Criteria for People" chapter opener. */}
      {/* Wider than its grid column: it runs left under the text column (to about the Search button) so the fade has room to be gradual. */}
      <figure className="absolute inset-y-0 right-0 m-0 hidden w-[52%] overflow-hidden md:block">
        {/* The wide, short box crops the photo to about 135% of its fitted size, which is the zoom on the two women; no extra scale needed. */}
        <Image src="/images/knowledge-hub-weaving.jpg" alt="Two women in woven traditional dress working at a loom." fill loading="eager" sizes="(max-width: 767px) 1px, 52vw" className="object-cover object-[50%_20%] brightness-110 contrast-[.85] grayscale" />
        {/* High-key wash: fades to the header's white on the left, and stays lightly veiled across the rest. */}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_right,var(--surface)_0%,rgb(255_255_255/.97)_10%,rgb(255_255_255/.88)_20%,rgb(255_255_255/.72)_30%,rgb(255_255_255/.54)_40%,rgb(255_255_255/.38)_50%,rgb(255_255_255/.27)_62%,rgb(255_255_255/.2)_78%,rgb(255_255_255/.18)_100%)]" />
        {/* Credit in the same plain style as the About and NbS Criteria photo credits. Those sit on dark photos; this one is washed light, so a short dark fade in the corner keeps the light text readable. */}
        <figcaption className="absolute bottom-0 right-0 bg-[radial-gradient(ellipse_at_bottom_right,rgb(38_38_38/.85)_25%,transparent_72%)] pb-3 pl-28 pr-4 pt-12 text-xs text-on-dark-muted">Image © RECOFTC</figcaption>
      </figure>
    </header>
    {children}
    <TrackDirectory q={d.q} empty={empty} page={d.page} filters={FACETS.flatMap((f) => d.selected[f].map((v) => `${f}=${v}`))} />
    <section className="bg-surface-2 px-[var(--pad-x)] pb-[var(--section-y)] pt-10" aria-labelledby="hub-results">
      <h2 id="hub-results" className="sr-only">Results</h2>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <p role="status" className="m-0 flex items-baseline gap-2">
          <strong className="font-display text-3xl font-semibold leading-none text-primary">{d.total}</strong>
          <span className="text-sm text-muted-foreground">{d.total === 1 ? 'item' : 'items'}{d.q && ` for “${d.q}”`}</span>
        </p>
        {d.layout !== 'events' && <label className="flex items-center gap-2 text-sm font-normal">Sort by
          <select name="sort" defaultValue={d.sort} className="m-0 w-auto py-2">
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="az">Title A to Z</option>
          </select>
        </label>}
      </div>
      <div className="grid gap-8 pt-6 min-[901px]:grid-cols-[240px_minmax(0,1fr)]">
        <FilterPanel d={d} path={path} facets={facets} />
        <div className="flex min-w-0 flex-col gap-6">
          <Chips d={d} path={path} params={params} facets={facets} />
          {empty ? <Empty d={d} path={path} /> : d.layout === 'events' ? <>
            {d.page === 1 && <section aria-labelledby="hub-upcoming" className="flex flex-col gap-4">
              <h3 id="hub-upcoming" className="m-0 text-2xl">Upcoming</h3>
              {d.upcoming.length ? <Results d={d} items={d.upcoming} tagHref={tagHref} /> : <p className="m-0 text-sm text-muted-foreground">No upcoming events match right now.</p>}
            </section>}
            {d.items.length > 0 && <section aria-labelledby="hub-past" className="flex flex-col gap-4">
              <h3 id="hub-past" className="m-0 text-2xl">Past events</h3>
              <Results d={d} items={d.items} tagHref={tagHref} />
            </section>}
          </> : <Results d={d} items={d.items} tagHref={tagHref} />}
          <Pagination d={d} path={path} params={params} />
        </div>
      </div>
    </section>
  </HubForm>;
}
