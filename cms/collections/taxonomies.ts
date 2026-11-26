import type { CollectionConfig, Field } from 'payload';
import { anyone, isAdmin } from '../access';
import { templates } from '../templates';

const taxonomy = (slug: string, singular: string, plural: string, fields: Field[] = []): CollectionConfig => ({
  slug,
  labels: { singular, plural },
  admin: { group: 'Taxonomies', useAsTitle: 'name', defaultColumns: ['name', 'slug', ...fields.flatMap((f) => ('name' in f ? [f.name] : []))] },
  access: { read: anyone, create: isAdmin, update: isAdmin, delete: isAdmin },
  defaultSort: fields.some((f) => 'name' in f && f.name === 'sort') ? 'sort' : 'name',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { description: 'Used in URLs and filters. Lower case, hyphens, no spaces.' } },
    ...fields,
  ],
});

const sort: Field = { name: 'sort', type: 'number', defaultValue: 0, admin: { description: 'Lower numbers come first.' } };

export const Categories = taxonomy('categories', 'Category', 'Categories', [
  { name: 'description', type: 'textarea', admin: { description: 'One line shown on the hub tile.' } },
  sort,
]);

export const Types = taxonomy('types', 'Type', 'Types', [
  { name: 'category', type: 'relationship', relationTo: 'categories', required: true },
  {
    name: 'template',
    type: 'select',
    required: true,
    options: [...templates],
    admin: { description: 'Which form and page layout items of this type use.' },
  },
  sort,
  { name: 'active', type: 'checkbox', defaultValue: true, admin: { description: 'Untick to hide this type on the public site until it is confirmed. Editors can still use it.' } },
]);

export const Topics = taxonomy('topics', 'Topic', 'Topics', [sort]);

export const Countries = taxonomy('countries', 'Country', 'Countries', [
  {
    name: 'group',
    type: 'select',
    required: true,
    defaultValue: 'asean',
    options: [
      { label: 'ASEAN member state', value: 'asean' },
      { label: 'Regional', value: 'regional' },
      { label: 'Global', value: 'global' },
    ],
  },
  sort,
]);

export const Languages = taxonomy('languages', 'Language', 'Languages');

export const Organisations = taxonomy('organisations', 'Organisation', 'Organisations', [
  { name: 'url', label: 'Website', type: 'text' },
]);
