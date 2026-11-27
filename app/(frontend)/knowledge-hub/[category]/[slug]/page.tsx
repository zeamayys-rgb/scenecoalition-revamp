import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import type { Country, Document, Item, Language, Media, Organisation, Topic, Type } from '@/payload-types';
import { rsvpState } from '@/lib/events';
import { eventItems, hrefOf, hubHref, itemByPreviousSlug, itemBySlug, relatedItems, rsvpCount, SITE, taxonomies } from '@/lib/hub';
import { lexicalText } from '@/lib/lexical';
import { itemJsonLd, jsonLdString } from '@/lib/seo';
import { Shell } from '../../../components';
import { BackLink, CopyLink } from '../../DetailClient';
import { Album, Body, Citation, Figure, fileFormat, fileSize, Files, readingMinutes, Transcript, YouTube } from '../../detail';
import { Agenda, EventFacts, Recap, Rsvp } from '../../event';
import { Card, Sample } from '../../views';

type Props = { params: Promise<{ category: string; slug: string }> };

const objs = <T,>(v: unknown): T[] => (Array.isArray(v) ? v : v ? [v] : []).filter((x) => typeof x === 'object' && x) as T[];
const day = (iso: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(iso));

// Cached for five minutes; publishing or unpublishing an item refreshes it at once (cms/collections/Items.ts).
export const revalidate = 300;
export const generateStaticParams = async () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [item, tx] = await Promise.all([itemBySlug((await params).slug), taxonomies()]);
  if (!item) return {};
  const image = objs<Media>(item.seo?.image ?? item.cover)[0];
  const title = item.seo?.title || item.title;
  const description = item.seo?.description || item.summary;
  const href = hrefOf(item, tx);
  const images = image?.url ? [{ url: image.sizes?.wide?.url ?? image.url, alt: image.alt }] : [{ url: '/images/asean.png', alt: 'ASEAN regional map from SCeNe project assets' }];
  return {
    title: `${title} | SCeNe Coalition`,
    description,
    alternates: { canonical: href },
    openGraph: { type: 'article', url: href, siteName: 'SCeNe Coalition', title, description, images, publishedTime: item.publishedAt, modifiedTime: item.updatedAt },
    twitter: { card: 'summary_large_image', title, description, images: images.map((i) => i.url) },
    // Samples exist only to review layouts; keep them out of search engines.
    robots: item.isSample ? { index: false, follow: false } : undefined,
  };
}

export default async function ItemPage({ params }: Props) {
  const { category, slug } = await params;
  const [item, tx] = await Promise.all([itemBySlug(slug), taxonomies()]);
  if (!item) {
    const moved = await itemByPreviousSlug(slug);
    if (moved) permanentRedirect(hrefOf(moved, tx));
    notFound();
  }
  const href = hrefOf(item, tx);
  if (href !== `/knowledge-hub/${category}/${slug}`) redirect(href); // the category in the URL follows the item's type

  const type = item.type as Type;
  const cat = tx.categoryOf(type.id)!;
  const catPath = `/knowledge-hub/${cat.slug}`;
  const related = await relatedItems(item);
  const topics = objs<Topic>(item.topics);
  const countries = objs<Country>(item.countries);
  const event = objs<Item>(item.event)[0];
  const cover = objs<Media>(item.cover)[0];
  const firstFile = objs<Document>(item.files?.[0]?.file)[0];
  const t = item.template;
  const url = `${SITE}${href}`;
  const isEvent = t === 'event' && Boolean(item.startsAt);
  const state = isEvent ? rsvpState(item, await rsvpCount(item.id)) : 'none';
  const linked = state === 'past' ? await eventItems(item.id) : [];
  const jsonLd = itemJsonLd(item, url, SITE, [{ name: 'Knowledge Hub', url: `${SITE}/knowledge-hub` }, { name: cat.name, url: `${SITE}${catPath}` }]);

  // Metadata rows; filter values link back into the directory (brief 4.3 "tags that link into the directory").
  const rows: [string, React.ReactNode][] = [
    ['Type', <Link key="t" className="text-primary underline-offset-4 hover:underline" href={hubHref(catPath, { type: type.slug })}>{type.name}</Link>],
    ['Published', <time key="p" dateTime={item.publishedAt}>{day(item.publishedAt)}</time>],
    ...(item.year ? [['Year', item.year] as [string, React.ReactNode]] : []),
    ...(item.authors?.length ? [['Authors', item.authors.map((a) => a.name).join(', ')] as [string, React.ReactNode]] : []),
    ...(objs<Organisation>(item.organisations).length ? [['Organisations', objs<Organisation>(item.organisations).map((o) => o.name).join(', ')] as [string, React.ReactNode]] : []),
    ...(countries.length ? [['Countries', countries.map((c, i) => <span key={c.id}>{i > 0 && ', '}<Link className="text-primary underline-offset-4 hover:underline" href={hubHref('/knowledge-hub', { country: c.slug })}>{c.name}</Link></span>)] as [string, React.ReactNode]] : []),
    ['Language', objs<Language>(item.language)[0]?.name ?? 'English'],
    ...(item.version ? [['Version', item.version] as [string, React.ReactNode]] : []),
    ...(item.lastUpdated ? [['Last updated', day(item.lastUpdated)] as [string, React.ReactNode]] : []),
    ...(event ? [['Part of', <Link key="e" className="text-primary underline-offset-4 hover:underline" href={hrefOf(event, tx)}>{event.title}</Link>] as [string, React.ReactNode]] : []),
  ];

  const share = 'button button-secondary min-h-10 px-4';
  return <Shell><main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
    <article>
      <header className="border-b border-line bg-surface px-[var(--pad-x)] pb-10 pt-10">
        <BackLink href={catPath} label={`All ${cat.name.toLowerCase()}`} />
        <p className="mb-3 mt-8 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-wide text-primary">
          {type.name}{t === 'article' && item.body && <span className="text-muted-foreground">{readingMinutes(lexicalText(item.body).split(/\s+/).length)} min read</span>}<Sample item={item} />
        </p>
        <h1 className="m-0 mb-4 max-w-[22ch] font-display text-h1 font-semibold leading-[.92] tracking-tight">{item.title}</h1>
        <p className="m-0 max-w-[60ch] text-lead text-muted-foreground">{item.summary}</p>
        {(firstFile?.url || item.externalUrl || isEvent) && <div className="mt-8 flex flex-wrap gap-3">
          {state === 'open' && <a href="#rsvp" className="button button-primary">RSVP</a>}
          {isEvent && state !== 'past' && <a href={`${href}/calendar.ics`} download className="button button-secondary">Add to calendar</a>}
          {t === 'publication' && firstFile?.url && <a href={`/knowledge-hub/files/${firstFile.id}?item=${item.id}`} download className="button button-primary">Download {fileFormat(firstFile)}<span className="ml-2 font-normal">{fileSize(firstFile.filesize)}</span></a>}
          {item.externalUrl && <a href={item.externalUrl} target="_blank" rel="noopener noreferrer" className={`button ${t === 'technical' ? 'button-primary' : 'button-secondary'}`}>
            Open {new URL(item.externalUrl).hostname}<span aria-hidden="true">&nbsp;↗</span><span className="sr-only"> (opens in a new tab)</span>
          </a>}
        </div>}
      </header>

      {/* Reading templates keep a text-width column; albums and videos use the full width. */}
      <div className={`grid gap-12 bg-surface px-[var(--pad-x)] py-12 lg:justify-between ${t === 'gallery' || t === 'video' ? 'lg:grid-cols-[minmax(0,1fr)_300px]' : 'lg:grid-cols-[minmax(0,760px)_300px]'}`}>
        <div className="flex min-w-0 flex-col gap-12">
          {t === 'video' && item.youtubeUrl && <div className="flex flex-col gap-4">
            <YouTube url={item.youtubeUrl} title={item.title} item={item.id} />
            {item.duration && <p className="m-0 text-sm text-muted-foreground">Duration {item.duration}</p>}
            <Transcript text={item.transcript} />
          </div>}
          {t === 'gallery' && <Album item={item} />}
          {(t === 'article' || t === 'technical' || isEvent) && cover && <Figure media={cover} priority />}
          {(t === 'article' || t === 'technical') && <Body data={item.body} hrefOfItem={(i) => hrefOf(i, tx)} item={item.id} />}
          {t === 'technical' && !item.body && item.externalUrl && <p className="m-0 max-w-[60ch]">The documentation lives on <a className="font-semibold text-primary underline underline-offset-4" href={item.externalUrl} target="_blank" rel="noopener noreferrer">{new URL(item.externalUrl).hostname}</a>.</p>}
          {t === 'publication' && <><Files item={item} /><Citation text={item.citation} /></>}
          {isEvent && <>
            <EventFacts item={item} />
            {state === 'past' && <Recap item={item} linked={linked} hrefOf={(i) => hrefOf(i, tx)} />}
            <Body data={item.body} hrefOfItem={(i) => hrefOf(i, tx)} item={item.id} />
            <Agenda item={item} />
            <Rsvp item={item} state={state} />
          </>}
        </div>

        <aside className="flex flex-col gap-8" aria-label="About this item">
          {t === 'publication' && cover?.url && <Figure media={cover} />}
          <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">
            {rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="m-0">{v}</dd></div>)}
          </dl>
          {topics.length > 0 && <div className="flex flex-col gap-3">
            <h2 className="m-0 p-0 text-xl">Topics</h2>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {topics.map((tp) => <li key={tp.id}><Link href={hubHref('/knowledge-hub', { topic: tp.slug })} className="inline-flex min-h-8 items-center rounded-control border border-line px-3 text-sm hover:border-primary hover:text-primary">{tp.name}</Link></li>)}
            </ul>
          </div>}
          <div className="flex flex-col gap-3">
            <h2 className="m-0 p-0 text-xl">Share</h2>
            <div className="flex flex-wrap gap-2">
              <CopyLink className={share} />
              <a className={share} target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>LinkedIn<span className="sr-only"> (opens in a new tab)</span></a>
              <a className={share} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${item.title} ${url}`)}`}>WhatsApp<span className="sr-only"> (opens in a new tab)</span></a>
              <a className={share} href={`mailto:?subject=${encodeURIComponent(item.title)}&body=${encodeURIComponent(url)}`}>Email</a>
            </div>
          </div>
        </aside>
      </div>
    </article>

    {related.length > 0 && <section aria-labelledby="related" className="bg-surface-2 px-[var(--pad-x)] py-12">
      <h2 id="related" className="m-0 mb-6 p-0 text-3xl">Related</h2>
      <div className="grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
        {related.map((r) => <Card key={r.id} item={r} href={hrefOf(r, tx)} tagHref={(tp) => hubHref('/knowledge-hub', { topic: tp.slug })} />)}
      </div>
    </section>}
  </main></Shell>;
}
