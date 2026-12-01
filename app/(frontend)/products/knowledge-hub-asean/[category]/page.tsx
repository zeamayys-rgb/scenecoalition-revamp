import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BASE, categories, isUpcoming, type Item, items, matches, newest } from '../content';
import { Crumbs, EventRow, ItemCard, SearchForm } from '../ui';

type Props = { params: Promise<{ category: string }>; searchParams: Promise<{ q?: string; type?: string }> };
// Digital Products has its own folder and layout, so it never reaches this page.
const find = (slug: string) => categories.find((c) => c.slug === slug && c.slug !== 'digital-products');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = find((await params).category);
  return c ? { title: `${c.name} | ASEAN Knowledge Hub`, description: c.blurb } : {};
}

// One listing for publications, articles, events and gallery. Search and the type filter are plain links and a GET form: no JavaScript.
export default async function Listing({ params, searchParams }: Props) {
  const c = find((await params).category);
  if (!c) notFound();
  const { q = '', type } = await searchParams;
  const path = `${BASE}/${c.slug}`;
  const all = items.filter((i) => i.category === c.slug);
  const types = [...new Set(all.map((i) => i.type))];
  const shown = newest(all.filter((i) => (!type || i.type === type) && (!q.trim() || matches(q, i.title, i.summary, i.type, i.org))));
  // A chip keeps the search words and swaps the type.
  const link = (t?: string) => {
    const query = new URLSearchParams({ ...(q && { q }), ...(t && { type: t }) }).toString();
    return query ? `${path}?${query}` : path;
  };

  const list = (rows: Item[]) => c.slug === 'events'
    ? <ul className="ak-events">{rows.map((i) => <EventRow key={i.slug} item={i} as="h2" />)}</ul>
    : <div className={`ak-grid${c.slug === 'gallery' ? ' ak-grid--wide' : ''}`}>{rows.map((i) => <ItemCard key={i.slug} item={i} as="h2" />)}</div>;
  // Events read forwards: what is coming first, soonest on top, then what has passed.
  const coming = shown.filter(isUpcoming).reverse();
  const past = shown.filter((i) => !isUpcoming(i));

  return <main id="main">
    <div className="ak-band"><div className="ak-wrap">
      <Crumbs trail={[[c.name]]} />
      <h1>{c.name}</h1>
      <p>{c.blurb}.</p>
      <SearchForm action={path} q={q} label={`Search ${c.name.toLowerCase()}`} />
    </div></div>
    <section className="ak-section"><div className="ak-wrap">
      <ul className="ak-chips" aria-label="Filter by type">
        <li><Link href={link()} className="ak-chip" aria-current={!type ? 'true' : undefined}>All</Link></li>
        {types.map((t) => <li key={t}><Link href={link(t)} className="ak-chip" aria-current={type === t ? 'true' : undefined}>{t}</Link></li>)}
      </ul>
      <p className="ak-meta" role="status" style={{ margin: '16px 0 24px' }}>{shown.length} {shown.length === 1 ? 'item' : 'items'}{q && ` for “${q}”`}{(q || type) && <> · <Link href={path} className="ak-link">Clear</Link></>}</p>
      {shown.length === 0 && <p>Nothing matches. Try a shorter word or another type.</p>}
      {c.slug !== 'events' ? list(shown) : <>
        {coming.length > 0 && <><h2 className="ak-sub">Upcoming and under way</h2>{list(coming)}</>}
        {past.length > 0 && <><h2 className="ak-sub">Past</h2>{list(past)}</>}
      </>}
    </div></section>
  </main>;
}
