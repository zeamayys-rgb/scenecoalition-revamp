import type { Metadata } from 'next';
import Link from 'next/link';
import type { Type } from '@/payload-types';
import { directory, hrefOf, hubHref, listingMeta, type Params, upcomingEvents } from '@/lib/hub';
import { Shell } from '../components';
import Directory from './Directory';
import { EventRow } from './views';

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  return {
    title: 'Knowledge Hub | SCeNe Coalition',
    description: 'Publications, articles, events, photos, videos and technical resources on nature-based solutions in Southeast Asia.',
    ...listingMeta('/knowledge-hub', await searchParams),
  };
}

// Hub index (brief 4.1): compact header with search, category tiles, upcoming events, then the latest items.
// While a search or filter is on, or past page 1, the tiles and events strip step aside and the page is just results.
export default async function KnowledgeHub({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const d = await directory(params);
  const browsing = !d.active && d.page === 1; // tiles and events only on the unfiltered first page
  const events = browsing ? await upcomingEvents() : [];
  const eventsCategory = events[0] && d.tx.categoryOf((events[0].type as Type).id);

  return <Shell><main>
    <Directory d={d} path="/knowledge-hub" params={params} title="Knowledge Hub"
      intro="Publications, articles, events, photos, videos and technical resources from the SCeNe Coalition.">
      {browsing && <section aria-labelledby="hub-categories" className="bg-surface px-[var(--pad-x)] py-10">
        <h2 id="hub-categories" className="sr-only">Browse by category</h2>
        <ul className="m-0 grid list-none gap-px border border-line bg-line p-0 sm:grid-cols-2 lg:grid-cols-5">
          {d.tx.categories.map((c) => {
            const types = d.types.filter((t) => d.tx.categoryOf(t.id)?.id === c.id);
            const total = types.reduce((s, t) => s + (d.counts.type.get(t.slug) ?? 0), 0);
            return <li key={c.id} className="flex flex-col gap-3 bg-surface p-6">
              <h3 className="m-0 text-2xl"><Link href={`/knowledge-hub/${c.slug}`} className="hover:text-primary hover:underline underline-offset-4">{c.name}</Link></h3>
              <p className="m-0 text-sm text-muted-foreground"><strong className="font-semibold text-ink">{total} {total === 1 ? 'item' : 'items'}</strong>{c.description && ` · ${c.description}`}</p>
              <ul className="m-0 flex list-none flex-col gap-1 border-t border-line p-0 pt-3">
                {types.map((t) => <li key={t.id}>
                  <Link href={hubHref(`/knowledge-hub/${c.slug}`, { type: t.slug })} className="flex justify-between gap-3 text-sm hover:text-primary">
                    <span>{t.name}</span><span className="text-muted-foreground">{d.counts.type.get(t.slug) ?? 0}</span>
                  </Link>
                </li>)}
              </ul>
            </li>;
          })}
        </ul>
      </section>}
      {events.length > 0 && <section aria-labelledby="hub-next" className="bg-surface px-[var(--pad-x)] pb-10">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="hub-next" className="m-0 p-0 text-2xl">Upcoming events</h2>
          {eventsCategory && <Link href={`/knowledge-hub/${eventsCategory.slug}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">All events</Link>}
        </div>
        <div className="grid gap-px border border-line bg-line md:auto-cols-fr md:grid-flow-col">
          {events.map((e) => <EventRow key={e.id} item={e} href={hrefOf(e, d.tx)} />)}
        </div>
      </section>}
    </Directory>
  </main></Shell>;
}
