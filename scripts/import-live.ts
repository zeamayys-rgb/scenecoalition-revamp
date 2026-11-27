// Imports the 12 posts from the live site (scenecoalition.org/api/posts) into the CMS (PLAN.md section 7).
// Run with `npm run import:live`. Safe to re-run: posts already imported (matched by Old site ID) are skipped.
// Every post arrives as a draft marked "In review", with a checklist in "Notes for editors". Nothing is published.
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical';
import { randomBytes } from 'node:crypto';
import { getPayload } from 'payload';
import { Window } from 'happy-dom'; // already installed with the Lexical editor; used only to parse the old HTML
import { slugify } from '../lib/slug';
import { youtubeId } from '../lib/youtube';
import config from '../payload.config';

const LIVE = 'https://scenecoalition.org';
const UA = 'SCeNe Knowledge Hub migration';
const payload = await getPayload({ config });

type Block = { type: string; inner?: string; url?: string; caption?: string; src?: string; title?: string };
type Post = { id: number; label: 'article' | 'press' | 'event'; title: string; subtitle?: string; date: string; imgUrl?: string; content: Block[] };

// Event dates appear only in the text, so these are read from it by hand and must be confirmed by an editor.
// Times are converted to UTC; tz is how the page shows them.
const EVENT_DATES: Record<number, { start: string; end: string; tz: string; venue?: string; note: string }> = {
  0: { start: '2025-09-24T06:00:00Z', end: '2025-09-25T04:00:00Z', tz: 'Asia/Jakarta', venue: 'Online', note: 'from the text: webinar 24 September 2025, 13:00–14:00 GMT+7, and demo session 25 September 2025, 10:00–11:00 GMT+7' },
  3: { start: '2023-12-02T06:45:00Z', end: '2023-12-02T07:30:00Z', tz: 'UTC', venue: 'COP28 Singapore Pavilion, Dubai', note: 'from the text: 2 December 2023, 10:45–11:30 GMT+4. Shown in UTC because Dubai is not in the time zone list' },
  6: { start: '2023-06-27T14:00:00Z', end: '2023-06-29T08:30:00Z', tz: 'Europe/Brussels', venue: 'Online', note: 'from the text: three sessions, 27–29 June 2023, CEST' },
  8: { start: '2023-06-27T07:00:00Z', end: '2023-06-29T16:00:00Z', tz: 'Europe/Brussels', venue: 'Brussels', note: 'from the title: 27–29 June 2023, Brussels. The 09:00–18:00 times are a guess' },
  9: { start: '2023-06-06T01:00:00Z', end: '2023-06-08T10:00:00Z', tz: 'Asia/Singapore', venue: 'Singapore', note: 'from the title: 6–8 June 2023, Singapore. The 09:00–18:00 times are a guess' },
  13: { start: '2026-02-26T02:00:00Z', end: '2026-02-26T02:00:00Z', tz: 'Asia/Jakarta', note: 'NOT FOUND in the text. The start is a placeholder (the old post date). Find the real dates and place before publishing' },
};
const TYPE_SLUG = { article: 'article', press: 'press-release', event: 'event' } as const;

const hex = () => randomBytes(12).toString('hex');
const plain = (html = '') => html.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const shorten = (text: string, max = 400) => {
  if (text.length <= max) return { text, cut: false };
  const cut = text.slice(0, max - 1);
  return { text: cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…', cut: true };
};

// --- HTML to the editor's format ---------------------------------------------------------------

class DOM { window: unknown; constructor(html: string) { const w = new Window(); w.document.body.innerHTML = html; this.window = w; } }
const editorConfig = await editorConfigFactory.default({ config: payload.config });
// Keeps bold, italic, links and lists; drops spans, underline, superscript and inline styles.
const tidy = (html: string) => html.replace(/<\/?(span|u|sup)\b[^>]*>/gi, '').replace(/\s(style|class|target|rel)="[^"]*"/gi, '');
const nodes = (html: string) => (convertHTMLToLexical({ editorConfig, html: tidy(html), JSDOM: DOM as never }).root.children as unknown[]);

// The old site used h1/h2 for registration links and date lines, h5/h6 for section headings.
const blockHtml = (b: Block) =>
  b.type === 'heading5' ? `<h2>${b.inner}</h2>`
  : b.type === 'heading6' ? `<h3>${b.inner}</h3>`
  : b.type === 'heading1' || b.type === 'heading2' ? `<p><strong>${b.inner}</strong></p>`
  : b.inner?.trim().startsWith('<') ? b.inner : `<p>${b.inner ?? ''}</p>`;

// --- Images ------------------------------------------------------------------------------------

const imported = new Map<string, number>();
let missingAlt = 0; // images needing alt text
async function image(url: string, caption: string | undefined, title: string) {
  if (imported.has(url)) return imported.get(url)!;
  const filename = `legacy-${url.split('/').pop()}`;
  const existing = (await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })).docs[0];
  if (existing) { imported.set(url, existing.id); return existing.id; }
  const res = await fetch(LIVE + url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`Image ${url}: HTTP ${res.status}`);
  const data = Buffer.from(await res.arrayBuffer());
  // Captions say what the photo is about, not what it shows, so every image needs real alt text from an editor.
  const alt = `Alt text needed: image from “${title}”`;
  missingAlt++;
  const doc = await payload.create({ collection: 'media', data: { alt, caption: caption?.trim() || undefined }, file: { data, mimetype: res.headers.get('content-type') ?? 'image/webp', name: filename, size: data.length } });
  imported.set(url, doc.id);
  return doc.id;
}

// --- Import --------------------------------------------------------------------------------------

const res = await fetch(`${LIVE}/api/posts`, { headers: { 'User-Agent': UA } });
const posts = ((await res.json()) as { data: Post[] }).data;
const types = Object.fromEntries((await payload.find({ collection: 'types', depth: 0, pagination: false })).docs.map((t) => [t.slug, t.id]));
const today = new Date().toISOString().slice(0, 10);
let created = 0;

for (const p of posts) {
  if ((await payload.count({ collection: 'items', where: { legacyId: { equals: p.id } } })).totalDocs) { console.log(`skip ${p.id}: already imported`); continue; }
  const isEvent = p.label === 'event';
  const before = missingAlt;
  const cover = p.imgUrl ? await image(p.imgUrl, undefined, p.title) : undefined;

  const children: unknown[] = [];
  let headings = false;
  for (const b of p.content) {
    if (b.type === 'img' && b.url) {
      if (b.url === p.imgUrl) continue; // same picture as the cover, which the page already shows
      children.push({ type: 'upload', version: 3, format: '', id: hex(), relationTo: 'media', value: await image(b.url, b.caption, p.title), fields: b.caption ? { caption: b.caption } : null });
    } else if (b.type === 'video' && b.src && youtubeId(b.src)) {
      children.push({ type: 'block', version: 2, format: '', fields: { id: hex(), blockName: '', blockType: 'youtube', url: `https://www.youtube.com/watch?v=${youtubeId(b.src)}`, caption: b.title } });
    } else if (b.type === 'hr') {
      children.push({ type: 'horizontalrule', version: 1 });
    } else if (b.inner) {
      headings ||= b.type.startsWith('heading');
      children.push(...nodes(blockHtml(b)));
    }
  }

  const summary = shorten(plain(p.subtitle) || plain(p.content.find((b) => b.type === 'p')?.inner));
  const when = isEvent ? EVENT_DATES[p.id] : undefined;
  const notes = [
    `Imported on ${today} from ${LIVE}/knowledge-hub/post/${p.id}. Check each point, then submit for review:`,
    missingAlt > before && `• Write alt text for ${missingAlt - before} image(s): open each one marked “Alt text needed” under Library › Images.`,
    '• Add authors and contributing organisations (the old site only said “Administrator”).',
    '• Assign topics and countries.',
    when && `• Confirm the event dates, time zone and place: ${when.note}.`,
    when && new Date(when.end) < new Date() && '• The event is over: remove or update registration links in the text, and add recordings or the album if there are any.',
    summary.cut && '• The summary was shortened to 400 characters; check it still reads well.',
    !p.subtitle && '• The old post had no summary; this one is its first paragraph.',
    headings && '• Headings were re-levelled; check the structure still reads well.',
    p.title === p.title.toUpperCase() && '• The title is in capitals on the old site; consider sentence case.',
  ].filter(Boolean).join('\n');

  await payload.create({
    collection: 'items',
    draft: true,
    data: {
      template: isEvent ? 'event' : 'article',
      type: types[TYPE_SLUG[p.label]],
      title: p.title.trim(),
      slug: slugify(p.title),
      summary: summary.text,
      cover,
      body: children.length ? { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children } } : undefined,
      publishedAt: new Date(p.date).toISOString(),
      legacyId: p.id,
      editorNotes: notes,
      ...(when && { startsAt: when.start, startsAt_tz: when.tz, endsAt: when.end === when.start ? undefined : when.end, endsAt_tz: when.tz, venue: when.venue }),
      _status: 'draft',
      review: { status: 'in_review' },
    } as never,
  });
  created++;
  console.log(`imported ${p.id}: ${p.title}`);
}

console.log(`Done: ${created} imported, ${imported.size} images, ${missingAlt} need alt text.`);
process.exit(0);
