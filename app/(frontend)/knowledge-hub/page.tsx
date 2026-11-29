import type { Metadata } from 'next';
import Link from 'next/link';
import type { Type } from '@/payload-types';
import { directory, hrefOf, listingMeta, type Params, upcomingEvents } from '@/lib/hub';
import { Shell } from '../components';
import { hubIcons } from '../hub-icons';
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
        <ul className="m-0 grid list-none gap-px border border-line bg-line p-0 sm:grid-cols-2 lg:grid-cols-4">
          {/* ponytail: Technical Resources tile hidden for now; drop the filter and go back to lg:grid-cols-5 to restore */}
          {/* Gallery goes last, matching the header menu; the rest keep their CMS order */}
          {d.tx.categories.filter((c) => c.slug !== 'technical-resources').sort((a, b) => +(a.slug === 'gallery') - +(b.slug === 'gallery')).map((c) => {
            const types = d.types.filter((t) => d.tx.categoryOf(t.id)?.id === c.id);
            const total = types.reduce((s, t) => s + (d.counts.type.get(t.slug) ?? 0), 0);
            // The title link stretches over the whole tile. Hover matches the item cards below (views.tsx) and the header menu icons.
            return <li key={c.id} className="group relative flex flex-col gap-3 bg-surface p-6 transition-colors duration-200 ease-out hover:bg-surface-3 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-primary">
              <div className="mb-1 flex items-center justify-between">
                <span aria-hidden="true" className="grid size-11 place-items-center rounded-control bg-primary-tint text-primary transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-0.5 group-hover:bg-primary group-hover:text-primary-foreground [&>svg]:size-6">{hubIcons[c.slug] ?? hubIcons.all}</span>
                <span aria-hidden="true" className="-translate-x-2 text-xl text-primary opacity-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0 group-hover:opacity-100">→</span>
              </div>
              <h3 className="m-0 text-2xl"><Link href={`/knowledge-hub/${c.slug}`} className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-[position:0_100%] bg-no-repeat pb-0.5 transition-[background-size,color] duration-300 ease-[cubic-bezier(.16,1,.3,1)] after:absolute after:inset-0 group-hover:bg-[length:100%_2px] group-hover:text-primary focus-visible:outline-none">{c.name}</Link></h3>
              <p className="m-0 text-sm text-muted-foreground"><strong className="font-semibold text-ink">{total} {total === 1 ? 'item' : 'items'}</strong>{c.description && ` · ${c.description}`}</p>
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
