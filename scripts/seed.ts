// Seeds Knowledge Hub taxonomies and clearly marked sample items for layout review.
// Run with `npm run seed`, or `npm run seed:taxonomies` for production (no samples). Safe to re-run: taxonomies are matched by slug, samples are replaced.
// Sample text is placeholder copy only — no statistics, quotes or claims about real work.
import path from 'path';
import { getPayload } from 'payload';
import { fileURLToPath } from 'url';
import type { Template } from '../cms/templates';
import config from '../payload.config';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const payload = await getPayload({ config });

type Taxonomy = 'categories' | 'types' | 'topics' | 'countries' | 'languages' | 'organisations';
const upsert = async (collection: Taxonomy, slug: string, data: Record<string, unknown>) => {
  const { docs } = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, depth: 0 });
  const doc = docs[0]
    ? await payload.update({ collection, id: docs[0].id, data: data as never })
    : await payload.create({ collection, data: { slug, ...data } as never });
  return doc.id as number;
};

// --- Taxonomies -------------------------------------------------------------------------------

const categories = {
  gallery: await upsert('categories', 'gallery', { name: 'Gallery', sort: 1, description: 'Photos, event albums and videos.' }),
  publications: await upsert('categories', 'publications', { name: 'Publications', sort: 2, description: 'Reports, modules and papers to download.' }),
  articles: await upsert('categories', 'articles', { name: 'Articles', sort: 3, description: 'News, press releases, blogs and stories from the field.' }),
  events: await upsert('categories', 'events', { name: 'Events', sort: 4, description: 'Upcoming and past events, with agendas and recordings.' }),
  technical: await upsert('categories', 'technical-resources', { name: 'Technical Resources', sort: 5, description: 'API references and developer documentation.' }),
};

// [slug, name, category, template, active]. Names follow the brief; Admins can rename them.
const typeRows = [
  ['photo-gallery', 'Photo gallery', 'gallery', 'gallery', true],
  ['event-album', 'Event album', 'gallery', 'gallery', true],
  ['video', 'Video', 'gallery', 'video', true],
  ['user-research', 'User Research', 'publications', 'publication', true],
  ['high-criteria-nbs', 'High Criteria NbS', 'publications', 'publication', true],
  ['nbs-rd-financing', 'NbS R&D Financing', 'publications', 'publication', false], // to be confirmed
  ['capacity-building-module', 'Capacity Building Module', 'publications', 'publication', true],
  ['technical-note', 'Technical Note', 'publications', 'publication', true],
  ['working-paper', 'Working Paper (MRV Framework)', 'publications', 'publication', true],
  ['article', 'Article', 'articles', 'article', true],
  ['press-release', 'Press Release', 'articles', 'article', true],
  ['blog', 'Blog', 'articles', 'article', true],
  ['stories-from-the-ground', 'Stories from the Ground', 'articles', 'article', true],
  ['case-study', 'Case Studies (NbS Incubator)', 'articles', 'article', true],
  ['event', 'Event', 'events', 'event', true],
  ['api-reference', 'API Reference', 'technical', 'technical', true],
  ['developer-docs', 'GitHub / Python documentation', 'technical', 'technical', true],
] as const;

const types: Record<string, { id: number; name: string; template: Template; category: string }> = {};
for (const [i, [slug, name, category, template, active]] of typeRows.entries()) {
  const id = await upsert('types', slug, { name, category: categories[category], template, active, sort: i });
  types[slug] = { id, name, template, category };
}

// Draft topic list from docs/knowledge-hub/PLAN.md (question 5) — to be confirmed.
const topicNames = [
  'Spatial data and the NbS Tool',
  'MRV (measurement, reporting and verification)',
  'Carbon markets and NbS finance',
  'High-integrity criteria and standards',
  'Capacity building',
  'Community rights and social safeguards',
  'Biodiversity',
  'Policy and governance',
];
const topics: number[] = [];
for (const [i, name] of topicNames.entries()) {
  topics.push(await upsert('topics', name.toLowerCase().replace(/\s*\(.*\)/, '').replace(/[^a-z0-9]+/g, '-'), { name, sort: i }));
}

const countryRows = [
  ['bn', 'Brunei Darussalam', 'asean'], ['kh', 'Cambodia', 'asean'], ['id', 'Indonesia', 'asean'], ['la', 'Lao PDR', 'asean'],
  ['my', 'Malaysia', 'asean'], ['mm', 'Myanmar', 'asean'], ['ph', 'Philippines', 'asean'], ['sg', 'Singapore', 'asean'],
  ['th', 'Thailand', 'asean'], ['tl', 'Timor-Leste', 'asean'], ['vn', 'Viet Nam', 'asean'],
  ['regional', 'Regional (Southeast Asia)', 'regional'], ['global', 'Global', 'global'],
] as const;
const countries: number[] = [];
for (const [i, [slug, name, group]] of countryRows.entries()) countries.push(await upsert('countries', slug, { name, group, sort: i }));

await upsert('languages', 'en', { name: 'English' });
const scene = await upsert('organisations', 'scene-coalition', { name: 'SCeNe Coalition', url: 'https://scenecoalition.org' });

if (process.argv.includes('no-samples') /* payload run passes words, not --flags */) {
  payload.logger.info(`Seed done: ${typeRows.length} types, ${topics.length} topics, ${countries.length} countries; no samples added.`);
  process.exit(0);
}

// --- Sample files -----------------------------------------------------------------------------

const image = async (file: string) => {
  const { docs } = await payload.find({ collection: 'media', where: { filename: { equals: file } }, limit: 1, depth: 0 });
  if (docs[0]) return docs[0].id;
  const doc = await payload.create({
    collection: 'media',
    data: { alt: 'Sample photo from SCeNe project assets (placeholder; replace before launch)', credit: 'SCeNe Coalition project assets' },
    filePath: path.join(root, 'public/images', file),
  });
  return doc.id;
};
const images: number[] = [];
for (const f of ['hero-nature.jpg', 'hero-people.jpg', 'hero-climate.jpg', 'project-feature.jpg', 'project-small.jpg', 'overview-bg.jpg', 'hero-bg.jpg']) images.push(await image(f));

// A one-page PDF built by hand, so the seed needs no binary fixture.
const samplePdf = (line: string) => {
  const stream = `BT /F1 20 Tf 72 760 Td (${line}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((o, i) => {
    const at = pdf.length;
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return at;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
};
const existingPdf = await payload.find({ collection: 'documents', where: { filename: { equals: 'sample-document.pdf' } }, limit: 1, depth: 0 });
const pdfData = samplePdf('Sample document - placeholder, not real SCeNe content');
const pdf = existingPdf.docs[0]?.id ?? (await payload.create({
  collection: 'documents',
  data: { pageCount: 1 },
  file: { data: pdfData, mimetype: 'application/pdf', name: 'sample-document.pdf', size: pdfData.length },
})).id;

// --- Sample items -----------------------------------------------------------------------------

const node = { format: '', indent: 0, version: 1, direction: 'ltr' as const };
const text = (t: string) => ({ type: 'text', text: t, format: 0, style: '', mode: 'normal', detail: 0, version: 1 });
const p = (t: string) => ({ ...node, type: 'paragraph', textFormat: 0, textStyle: '', children: [text(t)] });
const h = (t: string, tag: 'h2' | 'h3' = 'h2') => ({ ...node, type: 'heading', tag, children: [text(t)] });
const quote = (t: string) => ({ ...node, type: 'quote', children: [text(t)] });
const block = (fields: Record<string, unknown>) => ({ type: 'block', version: 2, format: '', fields: { blockName: '', ...fields } });
const richText = (...children: object[]) => ({ root: { ...node, type: 'root', children } });

const filler = 'This is placeholder text for reviewing the layout. It is not real SCeNe content and will be removed before launch.';
const articleBody = richText(
  p(filler),
  h('Sample section heading'),
  p(`${filler} A second paragraph checks line length, spacing and how links and emphasis sit in running text.`),
  quote('Sample quotation used only to check how quotes are styled.'),
  { type: 'upload', version: 3, format: '', id: 'sample-upload', relationTo: 'media', value: images[1], fields: { caption: 'Sample image caption for checking figure styles.' } },
  block({ blockType: 'pullout', text: 'Sample pull-out text for checking the highlight style.', attribution: 'Placeholder attribution' }),
  h('A smaller sample heading', 'h3'),
  p(filler),
  block({ blockType: 'youtube', url: 'https://www.youtube.com/watch?v=qVHQ_FGJKuw', caption: 'Sample embedded video' }),
  p(filler),
);

const titles: Record<string, string[]> = {
  'photo-gallery': ['Sample photo gallery: community forest monitoring', 'Sample photo gallery: coastal restoration landscapes'],
  'event-album': ['Sample event album: regional NbS Tool clinic', 'Sample event album: coalition partner workshop'],
  video: ['Sample video: introducing the NbS Tool', 'Sample video: webinar recording'],
  'user-research': ['Sample user research: how project teams use spatial data', 'Sample user research: interview findings summary'],
  'high-criteria-nbs': ['Sample criteria guide: minimum requirements explained', 'Sample criteria annex: progression pathway'],
  'nbs-rd-financing': ['Sample financing paper: early-stage research and development', 'Sample financing brief: options for pilot funding'],
  'capacity-building-module': ['Sample module 1: introduction to nature-based solutions', 'Sample module 2: preparing a project concept note'],
  'technical-note': ['Sample technical note: reading land-cover layers', 'Sample technical note: preparing boundary files for upload'],
  'working-paper': ['Sample working paper: MRV framework draft for discussion', 'Sample working paper: MRV indicators and data sources'],
  article: ['Sample article: what makes a nature-based project fundable', 'Sample article: a deliberately long headline to check how cards and pages handle titles that wrap onto three lines'],
  'press-release': ['Sample press release: coalition announcement', 'Sample press release: tool update'],
  blog: ['Sample blog post: notes from the secretariat', 'Sample blog post: lessons from a design sprint'],
  'stories-from-the-ground': ['Sample site-visit story: working with a village forest group', 'Sample site-visit story: a day with a mangrove nursery team'],
  'case-study': ['Sample case study: Incubator pilot project profile', 'Sample case study: from concept note to feasibility'],
  event: ['Sample event: regional clinic on spatial data', "Sample event: funders' roundtable", 'Sample event: coalition learning exchange'],
  'api-reference': ['Sample API reference: NbS Tool data endpoints', 'Sample API reference: authentication guide'],
  'developer-docs': ['Sample developer guide: Python client quick start', 'Sample developer guide: contributing on GitHub'],
};

const removed = await payload.delete({ collection: 'items', where: { isSample: { equals: true } } });
const day = 86_400_000;
// `hour` is Jakarta time (UTC+7), matching the events' Asia/Jakarta time zone.
const at = (offsetDays: number, hour = 9) => new Date(Math.floor(Date.now() / day) * day + offsetDays * day + (hour - 7) * 3_600_000).toISOString();

// Events first, so albums and videos can point at the past one.
const eventPlans = [
  { days: 21, venue: 'Jakarta, Indonesia', onlineUrl: 'https://example.org/sample-online-link', rsvp: true },
  { days: 45, venue: 'Singapore', rsvp: true },
  { days: -30, venue: 'Manila, Philippines', rsvp: false },
];
const eventIds: number[] = [];
let n = 0;
const base = (slug: string, title: string, k: number) => {
  const type = types[slug];
  const i = n++;
  return {
    template: type.template,
    type: type.id,
    title,
    summary: k === 0
      ? `Sample ${type.name.toLowerCase()} for reviewing the ${type.category} layout. Placeholder text only, not real SCeNe content.`
      : 'A second sample to check spacing, filters and sorting with different lengths of text. Replace or delete before launch.',
    cover: images[i % images.length],
    publishedAt: new Date(Date.UTC(2024 + (i % 3), (i * 5) % 12, 1 + ((i * 7) % 27))).toISOString(),
    authors: [{ name: 'Sample Author' }],
    organisations: [scene],
    topics: [topics[i % topics.length], topics[(i + 3) % topics.length]],
    countries: [countries[i % countries.length]],
    isSample: true,
    _status: 'published' as const,
  };
};

for (const [k, title] of titles.event.entries()) {
  const plan = eventPlans[k];
  const doc = await payload.create({
    collection: 'items',
    data: {
      ...base('event', title, k),
      startsAt: at(plan.days),
      startsAt_tz: 'Asia/Jakarta',
      endsAt: at(plan.days, 16),
      endsAt_tz: 'Asia/Jakarta',
      venue: plan.venue,
      onlineUrl: plan.onlineUrl,
      agenda: [
        { time: '09:00–09:30', title: 'Sample session: welcome and introductions', speaker: 'Sample Speaker' },
        { time: '09:30–11:00', title: 'Sample session: working through an example', speaker: 'Sample Speaker', description: filler },
        { time: '11:00–11:30', title: 'Sample session: questions and next steps' },
      ],
      rsvp: {
        enabled: plan.rsvp, capacity: plan.rsvp ? 40 : undefined, closesAt: plan.rsvp ? at(plan.days - 3) : undefined,
        questions: plan.rsvp ? [
          ...(plan.onlineUrl ? [{ label: 'Sample question: how will you join?', required: true, options: 'In person\nOnline' }] : []),
          { label: 'Sample question: anything we should know (access needs, dietary needs)?' },
        ] : [],
      },
      recordings: plan.days < 0 ? [{ label: 'Sample recording', url: 'https://www.youtube.com/watch?v=rpp7cO0YIEs' }] : [],
    } as never,
  });
  eventIds.push(doc.id);
}
const pastEvent = eventIds[2];

const extra = (slug: string, k: number): Record<string, unknown> => {
  switch (types[slug].template) {
    case 'publication':
      return { files: [{ file: pdf, label: k === 0 ? 'Sample document (PDF)' : undefined }], year: 2024 + k, citation: 'Sample citation: placeholder text, not a real reference.' };
    case 'article':
      return { body: articleBody };
    case 'gallery':
      return { images: images.slice(k, k + 5), event: slug === 'event-album' ? pastEvent : undefined };
    case 'video':
      return { youtubeUrl: k === 0 ? 'https://www.youtube.com/watch?v=qVHQ_FGJKuw' : 'https://www.youtube.com/watch?v=rpp7cO0YIEs', duration: k === 0 ? '3:20' : '58:10', event: k === 1 ? pastEvent : undefined };
    case 'technical':
      return { externalUrl: slug === 'api-reference' ? 'https://nbstool.scenecoalition.org' : 'https://github.com', version: `0.${k + 1}.0`, lastUpdated: at(-60 * (k + 1)), body: k === 0 ? richText(p(filler)) : undefined };
    default:
      return {};
  }
};

for (const [slug, list] of Object.entries(titles)) {
  if (slug === 'event') continue;
  for (const [k, title] of list.entries()) {
    await payload.create({ collection: 'items', data: { ...base(slug, title, k), ...extra(slug, k) } as never });
  }
}

const { totalDocs } = await payload.count({ collection: 'items', where: { isSample: { equals: true } } });
payload.logger.info(`Seed done: ${typeRows.length} types, ${topics.length} topics, ${countries.length} countries; replaced ${removed.docs.length} samples with ${totalDocs}.`);
process.exit(0);
