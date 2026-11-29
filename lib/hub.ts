import config from '@payload-config';
import { getPayload, type Where } from 'payload';
import { cache } from 'react';
import type { Category, Item, Type } from '@/payload-types';

// Public Knowledge Hub queries. Every call uses overrideAccess: false, so visitors only ever get published items.

export type Params = Record<string, string | string[] | undefined>;
export const FACETS = ['type', 'topic', 'country', 'year', 'format', 'lang'] as const;
export type Facet = (typeof FACETS)[number];
export const SORTS = { newest: '-publishedAt', oldest: 'publishedAt', az: 'title' } as const;
const PAGE_SIZE = 24;
export const SITE = 'https://scenecoalition.org'; // same as metadataBase in app/(frontend)/layout.tsx

export const values = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean);
const idOf = (v: unknown) => (typeof v === 'object' && v ? (v as { id: number }).id : (v as number));

const payload = () => getPayload({ config });
const all = async <C extends 'categories' | 'types' | 'topics' | 'countries' | 'languages'>(collection: C) =>
  (await (await payload()).find({ collection, depth: 0, pagination: false, sort: collection === 'languages' ? 'name' : 'sort', overrideAccess: false })).docs;

export const taxonomies = cache(async () => {
  const [categories, types, topics, countries, languages] = await Promise.all([all('categories'), all('types'), all('topics'), all('countries'), all('languages')]);
  const activeTypes = types.filter((t) => t.active !== false);
  const categoryOf = (typeId: number) => categories.find((c) => c.id === idOf(activeTypes.find((t) => t.id === typeId)?.category));
  return { categories, types: activeTypes, topics, countries, languages, categoryOf };
});
type Taxonomies = Awaited<ReturnType<typeof taxonomies>>;

// Layout follows the templates of a category's types, so renaming a category or its slug never breaks it.
export type Layout = 'cards' | 'media' | 'publications' | 'events' | 'rows';
export const layoutFor = (category: Category | undefined, types: Type[]): Layout => {
  if (!category) return 'cards';
  const t = new Set(types.filter((x) => idOf(x.category) === category.id).map((x) => x.template));
  const only = (...allowed: string[]) => t.size > 0 && [...t].every((x) => allowed.includes(x));
  return only('gallery', 'video') ? 'media' : only('publication') ? 'publications' : only('event') ? 'events' : only('technical') ? 'rows' : 'cards';
};

export const hrefOf = (item: Item, tx: Taxonomies) => `/knowledge-hub/${tx.categoryOf(idOf(item.type))?.slug ?? 'all'}/${item.slug}`;

export function hubHref(path: string, params: Params, change: Params = {}) {
  const merged = { ...params, ...change };
  const sp = new URLSearchParams();
  for (const key of ['q', ...FACETS, 'sort', 'page']) for (const v of values(merged[key])) sp.append(key, v);
  const s = sp.toString();
  return s ? `${path}?${s}` : path;
}

type Row = Pick<Item, 'id' | 'type' | 'topics' | 'countries' | 'filterYear' | 'formats' | 'language'>;

export async function directory(params: Params, category?: Category) {
  const tx = await taxonomies();
  const p = await payload();
  const q = String(values(params.q)[0] ?? '').trim().slice(0, 100);
  const sort = (values(params.sort)[0] ?? '') in SORTS ? (values(params.sort)[0] as keyof typeof SORTS) : 'newest';
  const page = Math.max(1, Number.parseInt(values(params.page)[0] ?? '', 10) || 1);
  const selected = Object.fromEntries(FACETS.map((f) => [f, values(params[f])])) as Record<Facet, string[]>;
  const types = category ? tx.types.filter((t) => idOf(t.category) === category.id) : tx.types;
  const layout = layoutFor(category, tx.types);

  // Base set: the category's active types plus the search. Facets are applied below in memory.
  // ponytail: one scan of light rows gives every facet count; fine to a few thousand items, then move counts to SQL GROUP BY.
  const base: Where = { and: [{ type: { in: types.map((t) => t.id) } }, ...(q ? [{ searchText: { like: q } }] : [])] };
  const rows = (await p.find({
    collection: 'items', where: base, depth: 0, pagination: false, overrideAccess: false,
    select: { type: true, topics: true, countries: true, filterYear: true, formats: true, language: true },
  })).docs as Row[];

  const slugs = (list: { id: number; slug: string }[], v: unknown) => values((Array.isArray(v) ? v : v ? [v] : []).map((x) => list.find((t) => t.id === idOf(x))?.slug ?? ''));
  const keys = (r: Row): Record<Facet, string[]> => ({
    type: slugs(types, r.type),
    topic: slugs(tx.topics, r.topics),
    country: slugs(tx.countries, r.countries),
    year: r.filterYear ? [String(r.filterYear)] : [],
    format: r.formats ?? [],
    lang: r.language ? slugs(tx.languages, r.language) : ['en'], // empty language means English (see Items.language)
  });
  const keyed = rows.map((r) => ({ id: r.id, k: keys(r) }));
  const matches = (k: Record<Facet, string[]>, skip?: Facet) =>
    FACETS.every((f) => f === skip || !selected[f].length || selected[f].some((v) => k[f].includes(v)));

  // Each facet's counts apply every other active facet, so a count is what you get by ticking that box.
  const counts = Object.fromEntries(FACETS.map((f) => {
    const c = new Map<string, number>();
    for (const r of keyed) if (matches(r.k, f)) for (const v of r.k[f]) c.set(v, (c.get(v) ?? 0) + 1);
    return [f, c];
  })) as Record<Facet, Map<string, number>>;
  const ids = keyed.filter((r) => matches(r.k)).map((r) => r.id);

  const find = async (where: Where, opts: { sort: string; page?: number; limit?: number }) => ids.length
    ? p.find({ collection: 'items', where: { and: [{ id: { in: ids } }, where] }, depth: 1, overrideAccess: false, pagination: opts.limit !== 0, limit: opts.limit ?? PAGE_SIZE, page: opts.page, sort: opts.sort })
    : { docs: [] as Item[], totalDocs: 0, totalPages: 0, page: 1 };

  const now = new Date().toISOString();
  const upcomingWhere: Where = { or: [{ endsAt: { greater_than_equal: now } }, { and: [{ endsAt: { exists: false } }, { startsAt: { greater_than_equal: now } }] }] };
  const pastWhere: Where = { or: [{ endsAt: { less_than: now } }, { and: [{ endsAt: { exists: false } }, { startsAt: { less_than: now } }] }] };
  // Events: everything still to come (or happening now) on page 1, then past events newest first, paginated.
  const upcoming = layout === 'events' && page === 1 ? (await find(upcomingWhere, { sort: 'startsAt', limit: 0 })).docs : [];
  const results = layout === 'events' ? await find(pastWhere, { sort: '-startsAt', page }) : await find({}, { sort: SORTS[sort], page });

  return {
    tx, q, sort, page, selected, counts, types, layout, upcoming,
    items: results.docs, totalPages: results.totalPages, total: ids.length, baseTotal: rows.length,
    active: Boolean(q) || FACETS.some((f) => selected[f].length > 0),
  };
}
export type DirectoryData = Awaited<ReturnType<typeof directory>>;

export async function upcomingEvents(limit = 3) {
  const { types } = await taxonomies();
  const now = new Date().toISOString();
  return (await (await payload()).find({
    collection: 'items', depth: 1, limit, overrideAccess: false, sort: 'startsAt',
    where: { and: [{ type: { in: types.filter((t) => t.template === 'event').map((t) => t.id) } }, { or: [{ endsAt: { greater_than_equal: now } }, { startsAt: { greater_than_equal: now } }] }] },
  })).docs;
}

// Newest published items across every active type, for the homepage highlight.
export async function latestItems(limit = 3) {
  const { types } = await taxonomies();
  return (await (await payload()).find({
    collection: 'items', depth: 1, limit, sort: '-publishedAt', overrideAccess: false,
    where: { type: { in: types.map((t) => t.id) } },
  })).docs;
}

// A published item that used to live at this slug (renamed after publishing).
export async function itemByPreviousSlug(slug: string) {
  return (await (await payload()).find({ collection: 'items', where: { previousSlugs: { in: [slug] } }, depth: 0, limit: 1, overrideAccess: false })).docs[0];
}

export async function itemBySlug(slug: string) {
  // depth 2 so uploads inside the article body and gallery images arrive with their URLs and sizes.
  return (await (await payload()).find({ collection: 'items', where: { slug: { equals: slug } }, depth: 2, limit: 1, overrideAccess: false })).docs[0];
}

// Editors' picks first, then fill to three with the newest items that share a topic (Items.related description).
export async function relatedItems(item: Item, limit = 3) {
  const { types } = await taxonomies();
  const picked = (item.related ?? []).filter((r): r is Item => typeof r === 'object' && r !== null && types.some((t) => t.id === idOf(r.type)));
  const topics = (item.topics ?? []).map(idOf);
  if (picked.length >= limit || !topics.length) return picked.slice(0, limit);
  const more = await (await payload()).find({
    collection: 'items', depth: 1, limit: limit - picked.length, sort: '-publishedAt', overrideAccess: false,
    where: { and: [{ id: { not_in: [item.id, ...picked.map((r) => r.id)] } }, { topics: { in: topics } }, { type: { in: types.map((t) => t.id) } }] },
  });
  return [...picked, ...more.docs];
}

// Everything that points at this event (album, recordings, publications, articles), for its recap.
export async function eventItems(id: number) {
  const { types } = await taxonomies();
  return (await (await payload()).find({
    collection: 'items', depth: 1, pagination: false, sort: '-publishedAt', overrideAccess: false,
    where: { and: [{ event: { equals: id } }, { type: { in: types.map((t) => t.id) } }] },
  })).docs;
}

// Places taken. A count is not personal data, so it runs with full access; the entries themselves stay Admin-only.
export const rsvpCount = async (id: number) => (await (await payload()).count({ collection: 'rsvps', where: { event: { equals: id } } })).totalDocs;

// Directory metadata: filtered and sorted views point search engines at the plain list (page 2+ keeps its page);
// search results are not indexed, but their links are followed.
export function listingMeta(path: string, params: Params) {
  const page = Number(params.page) > 1 ? Number(params.page) : 1;
  return {
    alternates: { canonical: page > 1 ? `${path}?page=${page}` : path },
    robots: params.q ? { index: false, follow: true } : undefined,
  };
}
