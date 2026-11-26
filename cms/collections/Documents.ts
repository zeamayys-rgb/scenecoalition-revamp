import type { CollectionConfig } from 'payload';
import { anyone, isAdmin, signedIn } from '../access';

export const Documents: CollectionConfig = {
  slug: 'documents',
  admin: { group: 'Library', useAsTitle: 'filename', defaultColumns: ['filename', 'filesize', 'pageCount', 'updatedAt'] },
  access: { read: anyone, create: signedIn, update: signedIn, delete: isAdmin },
  upload: {
    mimeTypes: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  },
  fields: [
    // ponytail: entered by hand; auto-detect from the PDF when editors find it tedious.
    { name: 'pageCount', label: 'Number of pages', type: 'number', min: 1 },
  ],
};
