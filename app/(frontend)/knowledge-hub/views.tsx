import Image from 'next/image';
import Link from 'next/link';
import type { Document, Item, Media, Topic, Type } from '@/payload-types';

// How one item looks in each directory layout. Server components; no client JavaScript.

const obj = <T,>(v: unknown) => (typeof v === 'object' && v ? (v as T) : undefined);
const typeName = (item: Item) => obj<Type>(item.type)?.name ?? '';
const day = (iso: string, timeZone?: string | null, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: timeZone ?? 'Asia/Jakarta' }).format(new Date(iso));
const size = (bytes?: number | null) => (!bytes ? '' : bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
const format = (d?: Document) => (d?.mimeType === 'application/pdf' ? 'PDF' : d ? 'DOCX' : '');

function Cover({ item, className = '', sizes }: { item: Item; className?: string; sizes: string }) {
  const m = obj<Media>(item.cover) ?? obj<Media>(item.images?.[0]);
  const src = m?.sizes?.card?.url ?? m?.url;
  return <div className={`relative overflow-hidden bg-surface-3 ${className}`}>
    {src && <Image src={src} alt="" fill sizes={sizes} className="object-cover transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]" style={{ objectPosition: `${m?.focalX ?? 50}% ${m?.focalY ?? 50}%` }} />}
  </div>;
}

export function Sample({ item }: { item: Item }) {
  return item.isSample ? <span className="w-fit self-start rounded-control border border-dashed border-primary px-2 py-1 text-xs font-semibold text-primary-deep">Sample</span> : null;
}

// Title link stretches over the whole card; tag links sit above it so each stays its own target.
// Hover: the title turns primary and an underline draws in from the left (a background, so it follows wrapped lines),
// with the same easing as the header nav underline. Reduced motion is handled globally in globals.css.
function Title({ item, href, className }: { item: Item; href: string; className: string }) {
  return <h3 className={`m-0 font-display font-semibold text-balance ${className}`}>
    <Link href={href} className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-[position:0_100%] bg-no-repeat pb-0.5 transition-[background-size,color] duration-300 ease-[cubic-bezier(.16,1,.3,1)] after:absolute after:inset-0 group-hover:bg-[length:100%_2px] group-hover:text-primary focus-visible:outline-none">{item.title}</Link>
  </h3>;
}
const card = 'group relative flex min-w-0 flex-col bg-surface transition-colors duration-200 ease-out hover:bg-surface-3 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-primary';

function Tags({ item, tagHref }: { item: Item; tagHref: (topic: Topic) => string }) {
  const topics = (item.topics ?? []).map((t) => obj<Topic>(t)).filter((t): t is Topic => Boolean(t));
  if (!topics.length) return null;
  return <ul className="relative z-10 m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Topics">
    {topics.map((t) => <li key={t.id}><Link href={tagHref(t)} className="text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline">{t.name}</Link></li>)}
  </ul>;
}

export function Card({ item, href, tagHref }: { item: Item; href: string; tagHref: (t: Topic) => string }) {
  return <article className={card}>
    <Cover item={item} className="aspect-[16/10]" sizes="(max-width: 700px) 100vw, (max-width: 1200px) 50vw, 33vw" />
    <div className="flex flex-1 flex-col gap-3 p-6">
      <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-wide text-primary">
        <span>{typeName(item)}</span><Sample item={item} />
      </div>
      <Title item={item} href={href} className="text-2xl leading-tight" />
      <p className="m-0 line-clamp-3 text-sm text-muted-foreground">{item.summary}</p>
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-line pt-4">
        <Tags item={item} tagHref={tagHref} />
        <time dateTime={item.publishedAt} className="text-xs text-muted-foreground">{day(item.publishedAt)}</time>
      </div>
    </div>
  </article>;
}

export function MediaTile({ item, href }: { item: Item; href: string }) {
  const count = item.images?.length ?? 0;
  return <article className={card}>
    <Cover item={item} className="aspect-[4/3]" sizes="(max-width: 700px) 50vw, 25vw" />
    {item.template === 'video' && <span aria-hidden="true" className="absolute left-4 top-4 grid size-10 place-items-center rounded-control bg-forest/80 text-on-dark">▶</span>}
    <div className="flex flex-col gap-2 p-4">
      <span className="text-xs font-semibold uppercase tracking-wide text-primary">{typeName(item)}</span>
      <Title item={item} href={href} className="text-xl leading-tight" />
      <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        {item.template === 'video' ? (item.duration ? `Video · ${item.duration}` : 'Video') : `${count} photo${count === 1 ? '' : 's'}`}
        <Sample item={item} />
      </span>
    </div>
  </article>;
}

export function PublicationRow({ item, href }: { item: Item; href: string }) {
  const files = (item.files ?? []).map((f) => ({ ...f, doc: obj<Document>(f.file) })).filter((f) => f.doc?.url);
  const first = files[0]?.doc;
  return <article className="group relative grid gap-4 bg-surface p-6 md:grid-cols-[64px_minmax(0,1fr)_auto] md:items-center transition-colors duration-200 ease-out hover:bg-surface-3 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-primary">
    <span className="w-fit rounded-control bg-primary-tint px-2 py-1 text-xs font-semibold text-primary-deep">{format(first) || 'Link'}</span>
    <div className="flex min-w-0 flex-col gap-2">
      <span className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-wide text-primary">{typeName(item)}{item.year && <span className="text-muted-foreground">{item.year}</span>}<Sample item={item} /></span>
      <Title item={item} href={href} className="text-xl leading-tight" />
      <p className="m-0 line-clamp-2 text-sm text-muted-foreground">{item.summary}</p>
    </div>
    {first && <a className="button button-secondary relative z-10" href={`/knowledge-hub/files/${first.id}?item=${item.id}`} download>
      {files.length > 1 ? `Download (${files.length} files)` : `Download ${format(first)}`}{first.filesize ? <span className="ml-2 font-normal">{size(first.filesize)}</span> : null}
    </a>}
  </article>;
}

export function EventRow({ item, href }: { item: Item; href: string }) {
  const start = item.startsAt;
  return <article className="group relative grid grid-cols-[64px_minmax(0,1fr)] gap-4 bg-surface p-6 transition-colors duration-200 ease-out hover:bg-surface-3 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-primary">
    {start && <time dateTime={start} className="flex flex-col items-center justify-center rounded-card border border-line py-2 text-primary transition-colors duration-200 ease-out group-hover:border-primary group-hover:bg-primary-tint">
      <span className="font-display text-3xl font-semibold leading-none">{day(start, item.startsAt_tz, { day: 'numeric' })}</span>
      <span className="text-xs font-semibold uppercase">{day(start, item.startsAt_tz, { month: 'short' })}</span>
    </time>}
    <div className="flex min-w-0 flex-col gap-2">
      <Title item={item} href={href} className="text-xl leading-tight" />
      <p className="m-0 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
        {start && <span>{day(start, item.startsAt_tz, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })}</span>}
        <span>{[item.venue, item.onlineUrl && 'Online'].filter(Boolean).join(' · ')}</span>
      </p>
      <Sample item={item} />
    </div>
  </article>;
}

export function ResourceRow({ item, href }: { item: Item; href: string }) {
  return <article className="group relative flex flex-col gap-2 bg-surface p-6 transition-colors duration-200 ease-out hover:bg-surface-3 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-primary">
    <span className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-wide text-primary">
      {typeName(item)}{item.version && <span className="text-muted-foreground">v{item.version.replace(/^v/, '')}</span>}<Sample item={item} />
    </span>
    <Title item={item} href={href} className="text-xl leading-tight" />
    <p className="m-0 line-clamp-2 text-sm text-muted-foreground">{item.summary}</p>
    <span className="text-xs text-muted-foreground">
      {item.externalUrl ? `Links to ${new URL(item.externalUrl).hostname}` : 'On this site'}{item.lastUpdated && ` · Updated ${day(item.lastUpdated)}`}
    </span>
  </article>;
}
