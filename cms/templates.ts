// The fixed part of the content model: each template has its own fields and public layout, so it lives in code.
// Everything around it (categories, types, topics, countries, languages) is data that Admins edit in the CMS.
export const templates = [
  { label: 'Publication (document to download)', value: 'publication' },
  { label: 'Article (text read on the page)', value: 'article' },
  { label: 'Photo gallery or event album', value: 'gallery' },
  { label: 'Video', value: 'video' },
  { label: 'Event', value: 'event' },
  { label: 'Technical resource', value: 'technical' },
] as const;

export type Template = (typeof templates)[number]['value'];
