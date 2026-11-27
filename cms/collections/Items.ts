import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  lexicalEditor,
  UploadFeature,
} from '@payloadcms/richtext-lexical';
import type { Block, CollectionBeforeChangeHook, CollectionConfig, Field, Validate } from 'payload';
import { lexicalText } from '../../lib/lexical';
import { refreshHubPages } from '../../lib/revalidate';
import { slugify } from '../../lib/slug';
import { youtubeId } from '../../lib/youtube';
import { isAdmin, publishedOrSignedIn, signedIn } from '../access';
import type { Template } from '../templates';
import { templates } from '../templates';
import { enforceReview, rememberDraftFlag, reviewEndpoint, statuses, writeReviewEffects } from '../workflow';

// Every Knowledge Hub item lives in this one collection, so the public directory is a single query.
// The template decides which fields the form shows; the type (data) decides the label and category.

const when = (...t: Template[]) => (data: { template?: string }) => t.includes(data?.template as Template);

const isUrl = (v: unknown) => !v || /^https?:\/\/\S+$/.test(String(v)) || 'Use a full link starting with https://';
const isYouTube = (v: unknown) => !v || Boolean(youtubeId(String(v))) || 'Paste a YouTube link, e.g. https://www.youtube.com/watch?v=…';

// filterOptions narrows the picker; this also blocks API writes that pair a type with the wrong template.
const typeMatchesTemplate: Validate = async (value, { data, req }) => {
  if (!value) return 'Choose a type.';
  if (!data?.template || !req?.payload) return true;
  const id = typeof value === 'object' ? (value as { id: number }).id : value;
  const type = await req.payload.findByID({ collection: 'types', id, depth: 0, req });
  return type.template === data.template || 'This type uses a different template. Pick one that matches.';
};

const youtubeBlock: Block = {
  slug: 'youtube',
  labels: { singular: 'YouTube video', plural: 'YouTube videos' },
  fields: [
    { name: 'url', label: 'YouTube link', type: 'text', required: true, validate: isYouTube },
    { name: 'caption', type: 'text' },
  ],
};

const pulloutBlock: Block = {
  slug: 'pullout',
  labels: { singular: 'Pull-out', plural: 'Pull-outs' },
  fields: [
    { name: 'text', type: 'textarea', required: true },
    { name: 'attribution', type: 'text', admin: { description: 'Optional, e.g. a person and their role.' } },
  ],
};

const body: Field = {
  name: 'body',
  type: 'richText',
  admin: { condition: when('article', 'technical', 'event'), description: 'The main text. For events: the description, speakers and practical details (the agenda has its own field).' },
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      // h1 is the page title, so the body starts at h2.
      ...defaultFeatures.filter((f) => f.key !== 'heading' && f.key !== 'upload'),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
      UploadFeature({ collections: { media: { fields: [{ name: 'caption', type: 'text' }] } } }),
      BlocksFeature({ blocks: [youtubeBlock, pulloutBlock] }),
      FixedToolbarFeature(),
    ],
  }),
};

// ponytail: a short curated list keeps the database enum stable; add zones when an event needs one.
export const timezones = [
  'Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura', 'Asia/Singapore', 'Asia/Kuala_Lumpur', 'Asia/Manila',
  'Asia/Bangkok', 'Asia/Ho_Chi_Minh', 'Asia/Phnom_Penh', 'Asia/Vientiane', 'Asia/Yangon', 'Asia/Brunei',
  'Asia/Dili', 'Asia/Tokyo', 'Australia/Sydney', 'Europe/Brussels', 'Europe/London', 'America/New_York', 'UTC',
].map((value) => ({ label: value.replace('_', ' '), value }));

const dateTime = { pickerAppearance: 'dayAndTime' as const };

const ids = (v: unknown): number[] =>
  (Array.isArray(v) ? v : v ? [v] : []).map((x) => (typeof x === 'object' ? (x as { id: number }).id : x)).filter(Boolean);

// Copies what the public directory filters and searches on into plain columns, so it is one query (brief 4.4).
// ponytail: topic and file names are copied at save time; renaming a topic updates the index when each item is next saved.
// Publishing under a new slug keeps the old one, so shared links still reach the item.
const keepPublishedSlug: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  if (operation !== 'update' || data._status !== 'published' || !originalDoc?.id) return data;
  const live = await req.payload.findByID({ collection: 'items', id: originalDoc.id, depth: 0, draft: false, req, overrideAccess: true, disableErrors: true });
  if (live?._status === 'published' && live.slug && data.slug && live.slug !== data.slug) {
    data.previousSlugs = [...new Set([...(originalDoc.previousSlugs ?? []), live.slug])].filter((x) => x !== data.slug);
  }
  return data;
};

const indexForDirectory: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const doc = { ...originalDoc, ...data };
  const lookup = async (collection: 'topics' | 'documents', list: number[]) =>
    list.length ? (await req.payload.find({ collection, where: { id: { in: list } }, depth: 0, limit: list.length, pagination: false, req })).docs : [];
  const topics = (await lookup('topics', ids(doc.topics))) as { name: string }[];
  const files = (await lookup('documents', ids((doc.files ?? []).map((f: { file: unknown }) => f.file)))) as { filename?: string | null; mimeType?: string | null }[];
  data.searchText = [
    doc.title, doc.summary, lexicalText(doc.body), doc.transcript, doc.citation, doc.venue,
    ...(doc.authors ?? []).map((a: { name: string }) => a.name), ...topics.map((t) => t.name), ...files.map((f) => f.filename),
  ].filter(Boolean).join(' ').replace(/\s+/g, ' ');
  data.formats = [...new Set(files.map((f) => (f.mimeType === 'application/pdf' ? 'pdf' : 'docx')))];
  const when = doc.template === 'event' ? doc.startsAt : doc.publishedAt;
  data.filterYear = doc.year ?? (when ? new Date(when).getUTCFullYear() : undefined);
  return data;
};

export const Items: CollectionConfig = {
  slug: 'items',
  labels: { singular: 'Hub item', plural: 'Hub items' },
  admin: {
    group: 'Knowledge Hub',
    useAsTitle: 'title',
    defaultColumns: ['title', 'template', 'type', 'review.status', '_status', 'publishedAt'],
    listSearchableFields: ['title', 'summary', 'slug'],
  },
  access: { read: publishedOrSignedIn, create: signedIn, update: signedIn, delete: isAdmin },
  versions: { drafts: { autosave: { interval: 2000 }, schedulePublish: true }, maxPerDoc: 50 },
  defaultSort: '-publishedAt',
  hooks: {
    beforeOperation: [rememberDraftFlag],
    beforeChange: [indexForDirectory, enforceReview, keepPublishedSlug],
    // Draft saves (autosave) never change the public page; live writes do.
    afterChange: [({ req }) => { if (!req.context.draftSave) refreshHubPages(); }, writeReviewEffects],
    // Comments belong to the item; the audit log keeps the title.
    beforeDelete: [async ({ id, req }) => { await req.payload.delete({ collection: 'review-comments', where: { item: { equals: id } }, req, overrideAccess: true }); }],
    afterDelete: [() => refreshHubPages(), async ({ doc, req }) => { if (req.user) await req.payload.create({ collection: 'audit-log', data: { action: 'deleted', user: req.user?.id, itemTitle: doc.title }, req, overrideAccess: true }); }],
  },
  endpoints: [{ path: '/:id/review', method: 'post', handler: reviewEndpoint }],
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'template',
              label: 'What are you adding?',
              type: 'select',
              required: true,
              options: [...templates],
              admin: { description: 'Choose this first. It decides which fields appear below.' },
            },
            {
              name: 'type',
              type: 'relationship',
              relationTo: 'types',
              required: true,
              filterOptions: ({ data }) => (data?.template ? { template: { equals: data.template } } : true),
              validate: typeMatchesTemplate,
            },
            { name: 'title', type: 'text', required: true },
            { name: 'summary', type: 'textarea', required: true, maxLength: 400, admin: { description: 'One or two sentences. Shown on cards, in search results and to search engines.' } },
            { name: 'cover', label: 'Cover image', type: 'upload', relationTo: 'media' },
            {
              name: 'externalUrl',
              label: 'External link',
              type: 'text',
              validate: isUrl,
              admin: { condition: when('publication', 'technical'), description: 'Where the resource lives elsewhere, e.g. a GitHub repository, external docs or a publisher page.' },
            },
            body,
            {
              type: 'collapsible',
              label: 'Publication',
              admin: { condition: when('publication') },
              fields: [
                {
                  name: 'files',
                  type: 'array',
                  minRows: 1,
                  labels: { singular: 'File', plural: 'Files' },
                  fields: [
                    { name: 'file', type: 'upload', relationTo: 'documents', required: true },
                    { name: 'label', type: 'text', admin: { description: 'Button text, e.g. "Full report (English)". Defaults to the file name.' } },
                  ],
                },
                { name: 'year', type: 'number', min: 1990, max: 2100 },
                { name: 'citation', label: 'How to cite', type: 'textarea' },
              ],
            },
            {
              type: 'collapsible',
              label: 'Gallery',
              admin: { condition: when('gallery') },
              fields: [
                { name: 'images', type: 'upload', relationTo: 'media', hasMany: true, minRows: 1, required: true, admin: { description: 'Drag to reorder. Captions, credits and alt text are edited on each image.' } },
              ],
            },
            {
              type: 'collapsible',
              label: 'Video',
              admin: { condition: when('video') },
              fields: [
                { name: 'youtubeUrl', label: 'YouTube link', type: 'text', required: true, validate: isYouTube },
                { name: 'duration', type: 'text', admin: { description: 'e.g. 12:45' } },
                { name: 'transcript', type: 'textarea' },
              ],
            },
            {
              type: 'collapsible',
              label: 'Event',
              admin: { condition: when('event') },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'startsAt', label: 'Starts', type: 'date', required: true, timezone: true, admin: { date: dateTime } },
                    { name: 'endsAt', label: 'Ends', type: 'date', timezone: true, admin: { date: dateTime } },
                  ],
                },
                { name: 'venue', type: 'text', admin: { description: 'Place and city. Leave empty for online-only events.' } },
                { name: 'onlineUrl', label: 'Online link', type: 'text', validate: isUrl },
                {
                  name: 'agenda',
                  label: 'Agenda / rundown',
                  type: 'array',
                  labels: { singular: 'Session', plural: 'Sessions' },
                  fields: [
                    { type: 'row', fields: [{ name: 'time', type: 'text', admin: { width: '25%', description: 'e.g. 09:00–09:30' } }, { name: 'title', type: 'text', required: true }] },
                    { name: 'speaker', type: 'text' },
                    { name: 'description', type: 'textarea' },
                  ],
                },
                {
                  name: 'rsvp',
                  label: 'RSVP',
                  type: 'group',
                  fields: [
                    { name: 'enabled', label: 'Accept RSVPs', type: 'checkbox', defaultValue: false },
                    { type: 'row', fields: [
                      { name: 'capacity', type: 'number', min: 1, admin: { description: 'Leave empty for no limit.' } },
                      { name: 'closesAt', label: 'Closes', type: 'date', admin: { date: dateTime, description: 'Leave empty to close when the event starts.' } },
                    ] },
                    {
                      name: 'questions',
                      label: 'Extra questions',
                      type: 'array',
                      admin: { description: 'Name, email and organisation are always asked.' },
                      fields: [
                        { type: 'row', fields: [{ name: 'label', type: 'text', required: true }, { name: 'required', type: 'checkbox', admin: { width: '20%' } }] },
                        { name: 'options', type: 'textarea', admin: { description: 'One choice per line makes it a drop-down. Leave empty for a text answer.' } },
                      ],
                    },
                    {
                      name: 'consentText',
                      label: 'Consent text',
                      type: 'textarea',
                      required: true,
                      // Draft wording; to be confirmed with WRI's privacy contact (PLAN.md Q10).
                      defaultValue: 'I agree that the SCeNe Coalition may store my name and contact details to manage this event. They are deleted 90 days after the event ends.',
                    },
                    { name: 'archivedCount', label: 'RSVPs already deleted', type: 'number', defaultValue: 0, admin: { readOnly: true, description: 'Kept after the 90-day clean-up removes personal data.' } },
                    { name: 'attendees', type: 'ui', admin: { components: { Field: '/cms/admin/RsvpSummary' } } },
                  ],
                },
                {
                  name: 'recordings',
                  label: 'Recordings and materials (after the event)',
                  type: 'array',
                  fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required: true }, { name: 'url', type: 'text', required: true, validate: isUrl }] }],
                },
              ],
            },
            {
              type: 'collapsible',
              label: 'Technical resource',
              admin: { condition: when('technical') },
              fields: [
                { type: 'row', fields: [{ name: 'version', type: 'text' }, { name: 'lastUpdated', type: 'date' }] },
              ],
            },
          ],
        },
        {
          label: 'Classification',
          fields: [
            { name: 'authors', type: 'array', labels: { singular: 'Author', plural: 'Authors' }, fields: [{ name: 'name', type: 'text', required: true }] },
            { name: 'organisations', label: 'Contributing organisations', type: 'relationship', relationTo: 'organisations', hasMany: true },
            { name: 'topics', type: 'relationship', relationTo: 'topics', hasMany: true },
            { name: 'countries', type: 'relationship', relationTo: 'countries', hasMany: true },
            { name: 'language', type: 'relationship', relationTo: 'languages', admin: { description: 'Leave empty for English.' } },
            {
              name: 'event',
              label: 'Part of event',
              type: 'relationship',
              relationTo: 'items',
              filterOptions: { template: { equals: 'event' } },
              admin: { condition: when('gallery', 'video', 'publication', 'article'), description: 'Shows this item on the event page, e.g. its album or recording.' },
            },
            {
              name: 'related',
              label: 'Related items',
              type: 'relationship',
              relationTo: 'items',
              hasMany: true,
              filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
              admin: { description: 'Shown first; the page fills up to three with items that share a topic.' },
            },
          ],
        },
        {
          label: 'Review',
          fields: [{ name: 'reviewPanel', type: 'ui', admin: { components: { Field: '/cms/admin/ReviewPanel' } } }],
        },
        {
          label: 'Numbers',
          fields: [{ name: 'numbers', type: 'ui', admin: { components: { Field: '/cms/admin/ItemNumbers' } } }],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'seo',
              type: 'group',
              admin: { description: 'Optional. Leave empty to use the title, summary and cover image.' },
              fields: [
                { name: 'title', type: 'text', maxLength: 70 },
                { name: 'description', type: 'textarea', maxLength: 160 },
                { name: 'image', label: 'Sharing image', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
      ],
    },
    {
      // Set only by cms/workflow.ts; whatever the form sends is ignored.
      name: 'review',
      type: 'group',
      admin: { position: 'sidebar', description: 'Change it on the Review tab.' },
      fields: [
        { name: 'status', label: 'Review status', type: 'select', options: [...statuses], defaultValue: 'draft', index: true, admin: { readOnly: true } },
        // Shown in words on the Review tab; read-only pickers here looked editable.
        { name: 'approvedBy', type: 'relationship', relationTo: 'users', admin: { hidden: true } },
        { name: 'approvedAt', type: 'date', admin: { hidden: true } },
        { name: 'editors', type: 'relationship', relationTo: 'users', hasMany: true, admin: { hidden: true } },
        { name: 'approvedHash', type: 'text', admin: { hidden: true } },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'Filled from the title. Changing it after publishing breaks shared links.' },
      hooks: { beforeValidate: [({ value, data }) => value || (data?.title ? slugify(data.title) : value)] },
    },
    {
      name: 'publishedAt',
      label: 'Publish date',
      type: 'date',
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar' },
    },
    {
      name: 'editorNotes',
      label: 'Notes for editors',
      type: 'textarea',
      admin: { position: 'sidebar', description: 'Never shown on the site. The import lists what to check here.' },
    },
    // Slugs this item was published under before; the detail page redirects them here (PLAN.md 7.4).
    { name: 'previousSlugs', type: 'text', hasMany: true, index: true, admin: { hidden: true } },
    { name: 'isSample', label: 'Sample item', type: 'checkbox', defaultValue: false, index: true, admin: { position: 'sidebar', description: 'Placeholder content for reviewing layouts. Never shown as real work.' } },
    // Filled by indexForDirectory on every save; never edited by hand.
    { name: 'searchText', type: 'textarea', admin: { hidden: true } },
    { name: 'formats', type: 'select', hasMany: true, options: ['pdf', 'docx'], admin: { hidden: true } },
    { name: 'filterYear', type: 'number', index: true, admin: { hidden: true } },
    { name: 'legacyId', label: 'Old site ID', type: 'number', index: true, admin: { position: 'sidebar', readOnly: true, description: 'From scenecoalition.org/knowledge-hub/post/{id}. Used for redirects.' } },
  ],
};
