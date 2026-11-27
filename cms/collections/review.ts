import type { CollectionConfig } from 'payload';
import { isAdmin, signedIn } from '../access';

const nobody = () => false;

// Written only by the review endpoint (cms/workflow.ts); shown on the item's Review tab.
export const ReviewComments: CollectionConfig = {
  slug: 'review-comments',
  admin: { hidden: true },
  access: { read: signedIn, create: nobody, update: nobody, delete: nobody },
  defaultSort: 'createdAt',
  fields: [
    { name: 'item', type: 'relationship', relationTo: 'items', required: true, index: true },
    // Not required: deleting a user keeps their comments, shown as "Someone".
    { name: 'author', type: 'relationship', relationTo: 'users' },
    { name: 'step', type: 'text' },
    { name: 'body', type: 'textarea', required: true },
  ],
};

// Who did what and when. Nobody can change or delete entries through the API, Admins included.
export const AuditLog: CollectionConfig = {
  slug: 'audit-log',
  labels: { singular: 'Audit entry', plural: 'Audit log' },
  admin: {
    group: 'Settings',
    useAsTitle: 'action',
    defaultColumns: ['createdAt', 'user', 'action', 'itemTitle', 'detail'],
    hidden: ({ user }) => user?.role !== 'admin',
  },
  access: { read: isAdmin, create: nobody, update: nobody, delete: nobody },
  defaultSort: '-createdAt',
  fields: [
    { name: 'action', type: 'text', required: true, index: true },
    { name: 'user', type: 'relationship', relationTo: 'users', index: true },
    { name: 'item', type: 'relationship', relationTo: 'items', index: true },
    { name: 'itemTitle', label: 'Item', type: 'text', admin: { description: 'Kept so the entry still makes sense if the item is deleted.' } },
    { name: 'detail', type: 'textarea' },
  ],
};
