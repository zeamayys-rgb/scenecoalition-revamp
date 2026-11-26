import type { CollectionConfig } from 'payload';
import { anyone, isAdmin, signedIn } from '../access';

// Images only. Documents (PDF, DOCX) live in their own collection so each keeps strict file types.
// Payload checks the file's actual bytes, not just its extension; SVG is excluded because it can carry scripts.
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Images' },
  admin: { group: 'Library', useAsTitle: 'alt', defaultColumns: ['filename', 'alt', 'credit', 'updatedAt'] },
  access: { read: anyone, create: signedIn, update: signedIn, delete: isAdmin },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    focalPoint: true,
    adminThumbnail: 'card',
    imageSizes: [
      { name: 'card', width: 800 },
      { name: 'wide', width: 1600 },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Alt text',
      type: 'text',
      required: true,
      admin: { description: 'What the image shows, for people who cannot see it. Not a caption.' },
    },
    { name: 'caption', type: 'text' },
    { name: 'credit', type: 'text', admin: { description: 'Photographer or organisation, e.g. "Photo: WRI Indonesia".' } },
  ],
};
