import type { CollectionConfig } from 'payload';
import { isAdmin, isAdminField, roles, signedIn } from '../access';

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { group: 'Settings', useAsTitle: 'name', defaultColumns: ['name', 'email', 'role'] },
  // ponytail: Payload's own email + password login. Swap for SSO once the sign-in decision is made.
  auth: true,
  access: {
    read: signedIn,
    create: isAdmin,
    update: ({ req: { user }, id }) => user?.role === 'admin' || user?.id === id,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      // The very first account (created at /admin) must be able to invite everyone else.
      async ({ data, operation, req }) => {
        if (operation === 'create' && (await req.payload.count({ collection: 'users', req })).totalDocs === 0) {
          data.role = 'admin';
        }
        return data;
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'contributor',
      options: [...roles],
      saveToJWT: true,
      access: { create: isAdminField, update: isAdminField },
    },
  ],
};
