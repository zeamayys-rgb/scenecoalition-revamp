import type { PostgresAdapter } from '@payloadcms/db-postgres';
import { sql } from '@payloadcms/db-postgres';
import type { CollectionConfig, Endpoint, Payload } from 'payload';
import { cleanEvent, dayOf, isBot, type TrackEvent } from '../lib/analytics';
import { signedIn } from './access';

const nobody = () => false;

// One row per day, metric and key, holding a count. Read by the Analytics view and each item's Numbers tab.
export const Stats: CollectionConfig = {
  slug: 'stats',
  admin: { hidden: true },
  access: { read: signedIn, create: nobody, update: nobody, delete: nobody },
  indexes: [{ fields: ['day', 'metric', 'key'], unique: true }],
  fields: [
    { name: 'day', type: 'text', required: true, index: true },
    { name: 'metric', type: 'text', required: true },
    { name: 'key', type: 'text', required: true },
    { name: 'item', type: 'relationship', relationTo: 'items', index: true },
    { name: 'count', type: 'number', required: true, defaultValue: 0 },
  ],
};

const db = (payload: Payload) => (payload.db as unknown as PostgresAdapter).drizzle;

// Adds one to each counter in a single statement per event.
export async function record(payload: Payload, events: TrackEvent[]) {
  const day = dayOf();
  for (const e of events) {
    await db(payload).execute(sql`
      insert into stats (day, metric, "key", item_id, count, updated_at, created_at)
      values (${day}, ${e.m}, ${e.k}, ${e.item ?? null}, 1, now(), now())
      on conflict (day, metric, "key") do update set count = stats.count + 1, updated_at = now()`);
  }
}

// Totals per metric and key for a date range (inclusive), optionally for one item.
export async function totals(payload: Payload, from: string, to: string, item?: number) {
  const { rows } = await db(payload).execute(sql`
    select metric, "key", max(item_id) as item, sum(count)::int as n from stats
    where day >= ${from} and day <= ${to} ${item ? sql`and item_id = ${item}` : sql``}
    group by metric, "key" order by n desc`);
  return rows as { metric: string; key: string; item: number | null; n: number }[];
}

const ITEM_PATH = /^\/knowledge-hub\/[\w-]+\/([\w-]+)$/;

// POST /api/track — sent by the browser with navigator.sendBeacon. Always answers 204 so it never shows errors.
export const trackEndpoint: Endpoint = {
  path: '/track',
  method: 'post',
  handler: async (req) => {
    const done = new Response(null, { status: 204 });
    const origin = req.headers.get('origin');
    if (isBot(req.headers.get('user-agent')) || (origin && new URL(origin).host !== req.headers.get('host'))) return done;
    const body = await req.json?.().catch(() => null);
    const events = (Array.isArray(body) ? body : []).slice(0, 10).map(cleanEvent).filter((e): e is TrackEvent => Boolean(e));
    for (const e of events) {
      // Page views of a hub item also count against the item, for its Numbers tab.
      const slug = e.m === 'pageview' && e.k.match(ITEM_PATH)?.[1];
      if (slug) {
        const { docs } = await req.payload.find({ collection: 'items', where: { slug: { equals: slug } }, depth: 0, limit: 1, select: {}, overrideAccess: false });
        e.item = docs[0]?.id;
      }
    }
    // Country comes from the host's request header and is only counted with the first page of a visit.
    const country = req.headers.get('x-vercel-ip-country');
    if (country && /^[A-Z]{2}$/.test(country) && events.some((e) => e.m === 'landing')) events.push({ m: 'country', k: country });
    await record(req.payload, events);
    return done;
  },
};
