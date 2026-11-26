import type { Access, FieldAccess } from 'payload';

// Phase 1 roles only gate the obvious: Admins manage people and taxonomies.
// The review workflow (who may submit, approve, publish) arrives in Phase 5.
export const roles = [
  { label: 'Contributor', value: 'contributor' },
  { label: 'Reviewer', value: 'reviewer' },
  { label: 'Admin', value: 'admin' },
] as const;

export const anyone: Access = () => true;
export const signedIn: Access = ({ req: { user } }) => Boolean(user);
export const isAdmin: Access = ({ req: { user } }) => user?.role === 'admin';
export const isAdminField: FieldAccess = ({ req: { user } }) => user?.role === 'admin';

// Visitors only ever see published content; editors also see drafts.
export const publishedOrSignedIn: Access = ({ req: { user } }) =>
  user ? true : { _status: { equals: 'published' } };
