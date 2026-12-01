import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import type { Country, Document, Item, Language, Media, Organisation, Topic, Type } from '@/payload-types';
import { rsvpState } from '@/lib/events';
import { eventItems, hrefOf, hubHref, itemByPreviousSlug, itemBySlug, relatedItems, rsvpCount, SITE, taxonomies } from '@/lib/hub';
import { lexicalText } from '@/lib/lexical';
import { itemJsonLd, jsonLdString } from '@/lib/seo';
import { Shell } from '../../../components';
import { CalendarCheck, CalendarPlus, Download, ExternalLink, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BackLink, CopyLink } from '../../DetailClient';
import { Album, Body, Citation, Figure, fileFormat, fileSize, Files, readingMinutes, Transcript, YouTube } from '../../detail';
import { Agenda, EventFacts, Recap, Rsvp } from '../../event';
import { Card, Sample } from '../../views';

type Props = { params: Promise<{ category: string; slug: string }> };

const objs = <T,>(v: unknown): T[] => (Array.isArray(v) ? v : v ? [v] : []).filter((x) => typeof x === 'object' && x) as T[];
const day = (iso: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(iso));

// Cached for five minutes; publishing or unpublishing an item refreshes it at once (cms/collections/Items.ts).
// Icon buttons follow Material's icon-button guidance: 40px round container, 24px icon, 48px touch target (the ::after), an accessible name and a tooltip.
const iconBase = 'relative size-10 rounded-full after:absolute after:-inset-1 [&_svg]:size-6';
const iconButton = `${iconBase} text-primary-deep hover:border-primary hover:bg-primary-tint hover:text-primary-deep`; // outlined
const iconFilled = `${iconBase} hover:bg-primary-deep`; // filled, for the page's main action

// lucide-react no longer ships brand logos; these are the Simple Icons glyphs (24×24).
const LINKEDIN = 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';
const WHATSAPP = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';
const Brand = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="!size-5"><path d={d} /></svg>;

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

  const wide = t === 'gallery' || t === 'video';
  const downloadLabel = ['Download', fileFormat(firstFile), fileSize(firstFile?.filesize)].filter(Boolean).join(' ');
  return <Shell><main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
    <article>
      {/* Same tracks as the reading grid below, so the header's left edge lines up with the text column. */}
      <header className={`border-b border-line bg-surface px-[var(--pad-x)] pb-10 pt-10 ${wide ? '' : 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,760px)_minmax(348px,1fr)]'}`}>
        <div className={wide ? '' : 'min-w-0 lg:col-start-2'}>
        <BackLink href={catPath} label={`All ${cat.name.toLowerCase()}`} />
        <p className="mb-3 mt-8 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-wide text-primary">
          {type.name}{t === 'article' && item.body && <span className="text-muted-foreground">{readingMinutes(lexicalText(item.body).split(/\s+/).length)} min read</span>}<Sample item={item} />
        </p>
        <h1 className="m-0 mb-4 max-w-[32ch] font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-none tracking-tight">{item.title}</h1>
        <p className="m-0 max-w-[60ch] text-lead text-muted-foreground">{item.summary}</p>
        {(firstFile?.url || item.externalUrl || isEvent) && <div className="mt-8 flex flex-wrap gap-3">
          {state === 'open' && <Button asChild size="icon" className={iconFilled}><a href="#rsvp" title="RSVP" aria-label="RSVP"><CalendarCheck aria-hidden="true" /></a></Button>}
          {isEvent && state !== 'past' && <Button asChild variant="outline" size="icon" className={iconButton}><a href={`${href}/calendar.ics`} download title="Add to calendar" aria-label="Add to calendar"><CalendarPlus aria-hidden="true" /></a></Button>}
          {t === 'publication' && firstFile?.url && <Button asChild size="icon" className={iconFilled}><a href={`/knowledge-hub/files/${firstFile.id}?item=${item.id}`} download title={downloadLabel} aria-label={downloadLabel}><Download aria-hidden="true" /></a></Button>}
          {item.externalUrl && <Button asChild variant={t === 'technical' ? 'default' : 'outline'} size="icon" className={t === 'technical' ? iconFilled : iconButton}><a href={item.externalUrl} target="_blank" rel="noopener noreferrer" title={`Open ${new URL(item.externalUrl).hostname}`} aria-label={`Open ${new URL(item.externalUrl).hostname} (opens in a new tab)`}><ExternalLink aria-hidden="true" /></a></Button>}
        </div>}
        </div>
      </header>

      {/* Reading templates centre a text-width column on the page (the empty left track mirrors the aside and
          collapses when there is no room); albums and videos use the full width. */}
      <div className={`grid gap-12 bg-surface px-[var(--pad-x)] py-12 ${wide ? 'lg:grid-cols-[minmax(0,1fr)_300px]' : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,760px)_minmax(348px,1fr)] lg:gap-x-0'}`}>
        <div className={`flex min-w-0 flex-col gap-12 ${wide ? '' : 'lg:col-start-2'}`}>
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

        <aside className={`flex flex-col gap-8 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start ${wide ? '' : 'lg:col-start-3 lg:ml-12 lg:w-[300px] lg:justify-self-end'}`} aria-label="About this item">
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
              <CopyLink className={iconButton} />
              <Button asChild variant="outline" size="icon" className={iconButton}><a title="Share on LinkedIn" aria-label="Share on LinkedIn (opens in a new tab)" target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}><Brand d={LINKEDIN} /></a></Button>
              <Button asChild variant="outline" size="icon" className={iconButton}><a title="Share on WhatsApp" aria-label="Share on WhatsApp (opens in a new tab)" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${item.title} ${url}`)}`}><Brand d={WHATSAPP} /></a></Button>
              <Button asChild variant="outline" size="icon" className={iconButton}><a title="Share by email" aria-label="Share by email" href={`mailto:?subject=${encodeURIComponent(item.title)}&body=${encodeURIComponent(url)}`}><Mail aria-hidden="true" /></a></Button>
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
