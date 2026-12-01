import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BASE, categories, isUpcoming, items, matches, newest, products } from './content';
import { categoryIcon, EventRow, ItemCard, ProductCard, SearchForm } from './ui';

export const metadata: Metadata = { title: 'ASEAN Knowledge Hub', description: 'Publications, articles, events and digital products on nature-based solutions and the ASEAN One Billion Trees Growing Initiative.' };

// Hub home. With ?q= it becomes a results page across everything, products included.
export default async function HubHome({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q?.trim() ?? '';
  const foundItems = q ? newest(items.filter((i) => matches(q, i.title, i.summary, i.type, i.org))) : [];
  const foundProducts = q ? products.filter((p) => matches(q, p.name, p.tagline, p.what, p.lead)) : [];
  const found = foundItems.length + foundProducts.length;
  const upcoming = items.filter((i) => i.category === 'events' && isUpcoming(i)).sort((a, b) => a.date.localeCompare(b.date));
  const count = (slug: string) => (slug === 'digital-products' ? products.length : items.filter((i) => i.category === slug).length);

  return <main id="main">
    <div className="ak-band"><div className="ak-wrap">
      <h1>ASEAN Knowledge Hub</h1>
      <p>Publications, articles, events and digital products on nature-based solutions and the ASEAN One Billion Trees Growing Initiative.</p>
      <SearchForm action={BASE} q={q} label="Search the hub" />
    </div></div>

    {q ? <section className="ak-section" aria-labelledby="results"><div className="ak-wrap">
      <div className="ak-heading"><h2 id="results">{found} {found === 1 ? 'result' : 'results'} for “{q}”</h2><Link href={BASE} className="ak-link ak-small">Clear search</Link></div>
      {found === 0 && <p>Nothing matches. Try a shorter word, or browse a category above.</p>}
      {foundProducts.length > 0 && <div className="ak-steps" style={{ marginBottom: 24 }}>{foundProducts.map((p) => <ProductCard key={p.slug} product={p} index={products.indexOf(p)} />)}</div>}
      <div className="ak-grid">{foundItems.map((i) => <ItemCard key={i.slug} item={i} />)}</div>
    </div></section> : <>
      <section className="ak-section" aria-labelledby="browse"><div className="ak-wrap">
        <h2 id="browse" className="sr-only">Browse by category</h2>
        <ul className="ak-tiles">
          {categories.map((c) => {
            const Icon = categoryIcon[c.slug];
            return <li key={c.slug} className="ak-tile">
              <Icon aria-hidden="true" />
              <h3><Link href={`${BASE}/${c.slug}`}>{c.name}</Link></h3>
              <p className="ak-meta">{c.blurb}</p>
              <span className="ak-small"><strong>{count(c.slug)}</strong> {count(c.slug) === 1 ? 'item' : 'items'}</span>
            </li>;
          })}
        </ul>
      </div></section>

      <section className="ak-section ak-section--tint" aria-labelledby="tools"><div className="ak-wrap">
        <div className="ak-heading"><h2 id="tools">Three tools. One journey from idea to impact.</h2><Link href={`${BASE}/digital-products`} className="ak-link ak-small">All digital products</Link></div>
        <div className="ak-steps">{products.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}</div>
      </div></section>

      <section className="ak-section" aria-labelledby="latest"><div className="ak-wrap">
        <div className="ak-heading"><h2 id="latest">Latest additions</h2></div>
        <div className="ak-grid">{newest(items.filter((i) => i.category !== 'events')).slice(0, 6).map((i) => <ItemCard key={i.slug} item={i} />)}</div>
      </div></section>

      {upcoming.length > 0 && <section className="ak-section ak-section--alt" aria-labelledby="upcoming"><div className="ak-wrap">
        <div className="ak-heading"><h2 id="upcoming">Upcoming events</h2><Link href={`${BASE}/events`} className="ak-link ak-small">All events <ArrowRight aria-hidden="true" size={14} style={{ display: 'inline' }} /></Link></div>
        <ul className="ak-events">{upcoming.map((e) => <EventRow key={e.slug} item={e} />)}</ul>
      </div></section>}
    </>}
  </main>;
}
