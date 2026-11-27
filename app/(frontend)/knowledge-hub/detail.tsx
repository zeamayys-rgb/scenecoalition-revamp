import { type JSXConvertersFunction, LinkJSXConverter, RichText } from '@payloadcms/richtext-lexical/react';
import Image from 'next/image';
import type { Document, Item, Media } from '@/payload-types';
import { youtubeId } from '@/lib/youtube';
import { type Photo, Gallery } from './DetailClient';

// Embedded pieces are `not-typeset`, so they set their own my-8 instead of typeset's flow spacing.
// Body of each detail template (brief 4.3). The page around them (header, metadata, tags, share, related) is shared.

const obj = <T,>(v: unknown) => (typeof v === 'object' && v ? (v as T) : undefined);
export const fileSize = (bytes?: number | null) => (!bytes ? '' : bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
export const fileFormat = (d?: Document) => (d?.mimeType === 'application/pdf' ? 'PDF' : 'DOCX');
const h2 = 'm-0 mb-4 p-0 text-3xl';

// ponytail: plain lazy iframe on the privacy-enhanced domain; swap for a click-to-load facade if consent rules require it (Phase 6).
export function YouTube({ url, title }: { url: string; title: string }) {
  const id = youtubeId(url);
  return id ? <div className="not-typeset relative aspect-video overflow-hidden rounded-card bg-forest">
    <iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={title} loading="lazy" className="absolute inset-0 size-full border-0"
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
  </div> : null;
}

const caption = (m: Media, text?: string | null) => [text ?? m.caption, m.credit].filter(Boolean).join(' · ');

export function Figure({ media, text, priority }: { media: Media; text?: string | null; priority?: boolean }) {
  const src = media.sizes?.wide?.url ?? media.url;
  if (!src) return null;
  return <figure className="not-typeset m-0 flex flex-col gap-2">
    <Image src={src} alt={media.alt} width={media.sizes?.wide?.width ?? media.width ?? 1600} height={media.sizes?.wide?.height ?? media.height ?? 900}
      sizes="(max-width: 1100px) 100vw, 760px" priority={priority} className="h-auto w-full rounded-card" />
    {caption(media, text) && <figcaption className="text-xs text-muted-foreground">{caption(media, text)}</figcaption>}
  </figure>;
}

export function Body({ data, hrefOfItem }: { data: Item['body']; hrefOfItem: (i: Item) => string }) {
  if (!data) return null;
  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    // Internal links can point at any collection; only hub items have a public page.
    ...LinkJSXConverter({ internalDocToHref: ({ linkNode }) => {
      const doc = linkNode.fields.doc;
      return doc?.relationTo === 'items' && typeof doc.value === 'object' ? hrefOfItem(doc.value as unknown as Item) : '#';
    } }),
    upload: ({ node }) => {
      const m = obj<Media>(node.value);
      return m ? <div className="not-typeset my-8"><Figure media={m} text={(node.fields as { caption?: string } | undefined)?.caption} /></div> : null;
    },
    blocks: {
      youtube: ({ node }: { node: { fields: unknown } }) => {
        const f = node.fields as { url: string; caption?: string };
        return <figure className="not-typeset mx-0 my-8 flex flex-col gap-2"><YouTube url={f.url} title={f.caption || 'Embedded video'} />
          {f.caption && <figcaption className="text-xs text-muted-foreground">{f.caption}</figcaption>}</figure>;
      },
      pullout: ({ node }: { node: { fields: unknown } }) => {
        const f = node.fields as { text: string; attribution?: string };
        return <aside className="not-typeset my-8 border-l-4 border-primary bg-primary-tint px-6 py-5">
          <p className="m-0 font-display text-2xl font-semibold leading-tight text-primary-deep">{f.text}</p>
          {f.attribution && <p className="m-0 mt-3 text-sm text-primary-deep">{f.attribution}</p>}
        </aside>;
      },
    },
  });
  return <RichText data={data} converters={converters} className="typeset typeset-article max-w-[42em]" />;
}

export function Files({ item }: { item: Item }) {
  const files = (item.files ?? []).map((f) => ({ label: f.label, doc: obj<Document>(f.file) })).filter((f) => f.doc?.url);
  if (!files.length) return null;
  const pdf = files.find((f) => f.doc?.mimeType === 'application/pdf')?.doc;
  return <section aria-labelledby="files" className="flex flex-col gap-4">
    <h2 id="files" className={h2}>{files.length > 1 ? 'Files' : 'File'}</h2>
    <ul className="m-0 grid list-none gap-px border border-line bg-line p-0">
      {files.map(({ label, doc }) => <li key={doc!.id} className="flex flex-wrap items-center gap-4 bg-surface p-4">
        <span className="rounded-control bg-primary-tint px-2 py-1 text-xs font-semibold text-primary-deep">{fileFormat(doc)}</span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold break-words">{label || doc!.filename}</span>
          <span className="text-xs text-muted-foreground">{[fileSize(doc!.filesize), doc!.pageCount && `${doc!.pageCount} ${doc!.pageCount === 1 ? 'page' : 'pages'}`].filter(Boolean).join(' · ')}</span>
        </span>
        <a href={doc!.url!} download className="button button-primary">Download<span className="sr-only"> {label || doc!.filename}</span></a>
      </li>)}
    </ul>
    {/* Closed <details> keeps the lazy iframe from loading the PDF until someone asks for the preview. */}
    {pdf && <details className="group">
      <summary className="cursor-pointer text-sm font-semibold text-primary underline-offset-4 hover:underline">Preview the PDF on this page</summary>
      <iframe src={pdf.url!} title={`Preview: ${pdf.filename}`} loading="lazy" className="mt-4 h-[80vh] w-full rounded-card border border-line" />
    </details>}
  </section>;
}

export function Citation({ text }: { text?: string | null }) {
  return text ? <section aria-labelledby="cite" className="flex flex-col">
    <h2 id="cite" className={h2}>How to cite</h2>
    <p className="m-0 max-w-[65ch] border-l-4 border-line pl-4 text-sm">{text}</p>
  </section> : null;
}

export function Album({ item }: { item: Item }) {
  const photos: Photo[] = (item.images ?? []).map((v) => obj<Media>(v)).filter((m): m is Media => Boolean(m?.url)).map((m) => ({
    thumb: m.sizes?.card?.url ?? m.url!, full: m.sizes?.wide?.url ?? m.url!, alt: m.alt, caption: m.caption, credit: m.credit,
    width: m.width ?? 1600, height: m.height ?? 1200,
  }));
  return photos.length ? <Gallery photos={photos} /> : null;
}

export function Transcript({ text }: { text?: string | null }) {
  return text ? <details className="rounded-card border border-line bg-surface p-4">
    <summary className="cursor-pointer font-semibold">Transcript</summary>
    <div className="mt-4 max-w-[65ch] whitespace-pre-line text-sm">{text}</div>
  </details> : null;
}

export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 200));
