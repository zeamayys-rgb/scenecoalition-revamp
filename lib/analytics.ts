// First-party analytics (PLAN.md section 5): daily totals only. No cookies, no IP addresses, no visitor IDs.
// Pure helpers live here; the database write is in cms/stats.ts.

export const METRICS = [
  'pageview', // key: path
  'landing', // key: referring site or "direct" (first page of a visit only)
  'country', // key: two-letter code (first page of a visit only)
  'search', // key: search term
  'search_empty', // key: search term that found nothing
  'filter', // key: facet=value
  'download', // key: document id
  'video_play', // key: YouTube id
  'gallery_open', // key: item id
  'outbound', // key: link
  'rsvp', // key: event id
] as const;
export type Metric = (typeof METRICS)[number];
export type TrackEvent = { m: Metric; k: string; item?: number };

// Search terms are what people type, so strip anything that looks personal before storing it.
export function cleanTerm(raw: string): string | null {
  const t = raw.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 80);
  if (!t) return null;
  if (/[^\s@]+@[^\s@]+/.test(t)) return null; // email address
  if ((t.match(/\d/g) ?? []).length >= 7) return null; // phone or ID number
  return t;
}

// Days follow Jakarta time, where the secretariat reads the numbers.
export const dayOf = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(d);
export const daysAgo = (n: number) => dayOf(new Date(Date.now() - n * 86_400_000));

// ponytail: a user-agent check catches honest crawlers only; add Vercel BotID if numbers look inflated.
export const isBot = (ua: string | null) => !ua || /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios|node-fetch/i.test(ua);

// Keeps keys short and in the expected shape, so the endpoint cannot be used to store arbitrary text.
export function cleanEvent(e: unknown): TrackEvent | null {
  if (!e || typeof e !== 'object') return null;
  const { m, k, item } = e as Record<string, unknown>;
  if (!METRICS.includes(m as Metric) || typeof k !== 'string') return null;
  let key: string | null = k.trim().slice(0, 300);
  if (m === 'search' || m === 'search_empty') key = cleanTerm(k);
  else if (m === 'pageview') key = /^\/[\w\-/.]*$/.test(key) ? key.slice(0, 200) : null;
  else if (m === 'landing') key = /^[a-z0-9.-]+$/i.test(key) ? key.toLowerCase().slice(0, 100) : null;
  else if (m === 'country') key = /^[A-Z]{2}$/.test(key) ? key : null;
  else if (m === 'outbound') key = /^https?:\/\//.test(key) ? key.split(/[?#]/)[0] : null; // query strings can carry personal data
  else if (m === 'filter') key = /^[a-z]+=[\w-]+$/.test(key) ? key : null;
  if (!key) return null;
  return { m: m as Metric, k: key, item: Number.isInteger(item) && (item as number) > 0 ? (item as number) : undefined };
}
