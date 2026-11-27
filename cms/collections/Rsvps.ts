import type { CollectionConfig, PayloadHandler } from 'payload';
import { isAdmin } from '../access';

// RSVP entries are personal data (brief 5.5): only Admins can see, change or export them (Q7 may widen this to the event owner).
// Visitors never write here through the API; the public form's server action creates entries with overrideAccess.
// scripts/rsvp-retention.ts deletes them 90 days after the event and keeps the count on the event.

const cell = (v: unknown) => {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stops spreadsheet apps running a typed formula
  return `"${s.replace(/"/g, '""')}"`;
};

const exportCsv: PayloadHandler = async (req) => {
  if (req.user?.role !== 'admin') return Response.json({ error: 'Only Admins can export RSVPs.' }, { status: 403 });
  const event = Number(new URL(req.url!).searchParams.get('event'));
  if (!event) return Response.json({ error: 'Add ?event=<id>.' }, { status: 400 });
  const { docs } = await req.payload.find({ collection: 'rsvps', where: { event: { equals: event } }, sort: 'createdAt', pagination: false, depth: 0, req });
  const questions = [...new Set(docs.flatMap((d) => (d.answers ?? []).map((a) => a.question)))];
  const rows = [
    ['Name', 'Email', 'Organisation', ...questions, 'Consent given', 'Submitted'],
    ...docs.map((d) => [d.name, d.email, d.organisation, ...questions.map((q) => d.answers?.find((a) => a.question === q)?.answer), d.consent ? 'Yes' : 'No', d.createdAt]),
  ];
  return new Response('﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="rsvps-event-${event}.csv"`, 'Cache-Control': 'no-store' },
  });
};

export const Rsvps: CollectionConfig = {
  slug: 'rsvps',
  labels: { singular: 'RSVP', plural: 'RSVPs' },
  admin: {
    group: 'Events',
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'organisation', 'event', 'createdAt'],
    hidden: ({ user }) => user?.role !== 'admin',
    description: 'Personal data. Deleted automatically 90 days after the event ends; the count is kept on the event.',
  },
  access: { create: () => false, read: isAdmin, update: isAdmin, delete: isAdmin },
  endpoints: [{ path: '/export.csv', method: 'get', handler: exportCsv }],
  fields: [
    { name: 'event', type: 'relationship', relationTo: 'items', required: true, index: true, filterOptions: { template: { equals: 'event' } } },
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'organisation', type: 'text' },
    { name: 'answers', type: 'array', fields: [{ name: 'question', type: 'text' }, { name: 'answer', type: 'textarea' }] },
    { name: 'consent', type: 'checkbox', required: true, admin: { readOnly: true } },
    { name: 'consentText', label: 'Consent text they agreed to', type: 'textarea', admin: { readOnly: true } },
    // Salted hash of the sender's IP, only for the per-IP submission limit; deleted with the entry.
    { name: 'ipHash', type: 'text', index: true, admin: { hidden: true } },
  ],
};
