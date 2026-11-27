import { createHash } from 'node:crypto';
import type { CollectionAfterChangeHook, CollectionBeforeChangeHook, CollectionBeforeOperationHook, PayloadHandler, PayloadRequest, Where } from 'payload';
import { APIError, commitTransaction, initTransaction, killTransaction } from 'payload';
import { sendEmail } from '../lib/email';

// Review workflow (brief 5.3, PLAN.md Q7/Q8 defaults):
// - Contributors write and submit; Reviewers comment, request changes and approve; Admins publish.
// - An approval is for one exact version and only counts if the approver did not edit it since the last publish.
// - Admins may publish without approval in an emergency, with a reason that goes into the audit log.
// Everything here runs on the server; the review fields in the form are display-only and their sent values are ignored.

export const statuses = [
  { label: 'Draft', value: 'draft' },
  { label: 'In review', value: 'in_review' },
  { label: 'Changes requested', value: 'changes_requested' },
  { label: 'Approved', value: 'approved' },
  { label: 'Published', value: 'published' },
  { label: 'Archived', value: 'archived' },
] as const;
export type Status = (typeof statuses)[number]['value'];
export type Role = 'contributor' | 'reviewer' | 'admin';
export type Action = 'submit' | 'request_changes' | 'approve' | 'comment' | 'publish_override';

type Review = { status?: Status | null; editors?: (number | { id: number })[] | null; approvedBy?: number | { id: number } | null; approvedAt?: string | null; approvedHash?: string | null };
type Doc = Record<string, unknown> & { id?: number; title?: string; _status?: string | null; review?: Review | null };

export const statusLabel = (s?: string | null) => statuses.find((x) => x.value === s)?.label ?? 'Draft';
const idOf = (v: unknown) => (typeof v === 'object' && v ? (v as { id: number }).id : (v as number));
const editorIds = (r?: Review | null) => (r?.editors ?? []).map(idOf);

// --- Rules (pure, checked by cms/workflow.check.ts) ----------------------------------------

// Who may take which review step, from which status. Returns the reason it is refused, or null.
export function refuse(action: Action, who: { role: Role; edited: boolean }, status: Status = 'draft'): string | null {
  const reviewer = who.role === 'reviewer' || who.role === 'admin';
  switch (action) {
    case 'comment': return null;
    case 'submit': return ['draft', 'changes_requested', 'archived'].includes(status) ? null : `It is already ${statusLabel(status).toLowerCase()}.`;
    case 'request_changes':
      if (!reviewer) return 'Only Reviewers and Admins can request changes.';
      return ['in_review', 'approved'].includes(status) ? null : 'Only items in review or approved can be sent back.';
    case 'approve':
      if (!reviewer) return 'Only Reviewers and Admins can approve.';
      if (who.edited) return 'You edited this version, so someone else must approve it.';
      return status === 'in_review' ? null : 'Submit it for review first.';
    case 'publish_override': return who.role === 'admin' ? null : 'Only Admins can publish.';
  }
}

// Fingerprint of everything a reader sees. Approval stores it; publishing needs the same fingerprint.
const SKIP = new Set(['id', 'review', '_status', 'createdAt', 'updatedAt', 'searchText', 'formats', 'filterYear', 'archivedCount', 'attendees', 'editorNotes', 'previousSlugs']);
const norm = (v: unknown, top = false): unknown => {
  if (Array.isArray(v)) return v.length ? v.map((x) => norm(x)) : undefined;
  if (v && typeof v === 'object') {
    // ponytail: a populated relationship (has createdAt) counts as its id; array rows have ids but no createdAt.
    if (!top && 'id' in v && 'createdAt' in v) return (v as { id: unknown }).id;
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(v).sort()) {
      const n = SKIP.has(k) ? undefined : norm((v as Record<string, unknown>)[k]);
      if (n !== undefined) out[k] = n;
    }
    return Object.keys(out).length ? out : undefined;
  }
  return v === null || v === '' ? undefined : v;
};
export const contentHash = (doc: unknown) => createHash('sha256').update(JSON.stringify(norm(doc, true) ?? null)).digest('hex');

// --- Side effects: audit log, review comments, notifications ---------------------------------

type Pending = { audit: { action: string; detail?: string }[]; notify: { to: 'reviewers' | 'admins' | 'involved'; subject: string }[] };
const pending = (req: PayloadRequest): Pending => ((req.context.review ??= { audit: [], notify: [] }) as Pending);

async function recipients(req: PayloadRequest, itemId: number, to: Pending['notify'][number]['to'], doc: Doc) {
  const ids = new Set<number>();
  if (to === 'involved') {
    editorIds(doc.review).forEach((i) => ids.add(i));
    const { docs } = await req.payload.find({ collection: 'review-comments', where: { item: { equals: itemId } }, depth: 0, pagination: false, req });
    docs.forEach((c) => ids.add(idOf(c.author)));
  }
  const roles = to === 'reviewers' ? ['reviewer', 'admin'] : to === 'admins' ? ['admin'] : [];
  const where: Where = roles.length ? { role: { in: roles } } : { id: { in: [...ids] } };
  const { docs } = await req.payload.find({ collection: 'users', where, depth: 0, pagination: false, req });
  return docs.filter((u) => u.id !== req.user?.id);
}

async function flush(req: PayloadRequest, doc: Doc) {
  const p = pending(req);
  req.context.review = undefined;
  for (const a of p.audit) {
    await req.payload.create({ collection: 'audit-log', data: { action: a.action, detail: a.detail, user: req.user?.id, item: doc.id, itemTitle: doc.title }, req, overrideAccess: true });
  }
  for (const n of p.notify) {
    for (const u of await recipients(req, doc.id!, n.to, doc)) {
      // ponytail: one email per step; switch to a daily digest if people find it noisy.
      await sendEmail({ to: u.email, subject: `${n.subject}: ${doc.title}`, text: `${n.subject}: ${doc.title}\n\nOpen it in the CMS: ${process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'}/admin/collections/items/${doc.id}` });
    }
  }
}

// --- Hooks on the items collection -------------------------------------------------------------

// beforeChange cannot tell a draft save from a live write, so remember the flag here.
// Writes only: reads of items (e.g. checking an audit entry's item link) must not reset it mid-save.
export const rememberDraftFlag: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (operation === 'create' || operation === 'update') req.context.draftSave = Boolean((args as { draft?: boolean }).draft);
  return args;
};

export const enforceReview: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  const user = req.user;
  const prev = ((originalDoc as Doc | undefined)?.review ?? {}) as Review;
  // Seed, retention and other scripts run without a user and set review fields themselves.
  if (!user) {
    if (operation === 'create' && data._status === 'published') data.review = { ...data.review, status: 'published' };
    return data;
  }
  const step = req.context.reviewStep as Review | undefined; // set only by the review endpoint below
  const next: Review = { ...prev, ...step, status: step?.status ?? prev.status ?? 'draft' };
  const p = pending(req);
  const merged = { ...originalDoc, ...data };
  const hash = contentHash(merged);

  if (!step && (operation === 'create' || hash !== contentHash(originalDoc))) {
    if (!editorIds(next).includes(user.id)) next.editors = [...editorIds(next), user.id];
    if (operation === 'create') p.audit.push({ action: 'created' });
    else if (await notRecentlyLogged(req, (originalDoc as Doc).id!, user.id)) p.audit.push({ action: 'edited' });
    if (next.status === 'approved') p.audit.push({ action: 'approval cleared', detail: 'Edited after approval; it needs approving again.' });
    if (next.status !== 'in_review' && next.status !== 'changes_requested') next.status = 'draft';
  }

  const live = !req.context.draftSave;
  const target = data._status ?? (live && operation === 'update' ? (originalDoc as Doc)._status : 'draft');
  if (target === 'published') {
    const override = req.context.overrideReason as string | undefined;
    if (user.role !== 'admin') throw new APIError('Only Admins can publish. Submit it for review in the Review tab.', 403, null, true);
    const approved = (next.status === 'approved' || next.status === 'published') && next.approvedHash === hash;
    if (!approved && !override) {
      throw new APIError('This version is not approved. A Reviewer who did not edit it must approve it in the Review tab, or use “Publish without approval” there.', 403, null, true);
    }
    if (next.status !== 'published' || override) {
      p.audit.push(override ? { action: 'published without approval', detail: override } : { action: 'published' });
      p.notify.push({ to: 'involved', subject: 'Published' });
    }
    if (override) Object.assign(next, { approvedBy: null, approvedAt: null, approvedHash: hash });
    next.status = 'published';
    next.editors = [];
  } else if (live && operation === 'update' && data._status === 'draft') {
    // Unpublish: takes the live page down.
    const main = await req.payload.findByID({ collection: 'items', id: (originalDoc as Doc).id!, depth: 0, draft: false, req, overrideAccess: true });
    if (main._status === 'published') {
      if (user.role !== 'admin') throw new APIError('Only Admins can unpublish.', 403, null, true);
      next.status = 'archived';
      p.audit.push({ action: 'unpublished' });
    }
  }
  data.review = next as typeof data.review;
  return data;
};

// ponytail: one "edited" entry per person per item per 30 minutes, so autosave does not flood the log.
async function notRecentlyLogged(req: PayloadRequest, item: number, user: number) {
  const since = new Date(Date.now() - 30 * 60_000).toISOString();
  const { totalDocs } = await req.payload.count({ collection: 'audit-log', where: { and: [{ item: { equals: item } }, { user: { equals: user } }, { action: { equals: 'edited' } }, { createdAt: { greater_than: since } }] }, req });
  return totalDocs === 0;
}

export const writeReviewEffects: CollectionAfterChangeHook = async ({ doc, req }) => {
  if (req.context.review) await flush(req, doc as Doc);
  return doc;
};

// --- POST /api/items/:id/review { action, note } ----------------------------------------------

const STEP: Record<Exclude<Action, 'comment' | 'publish_override'>, { status: Status; audit: string; notify: Pending['notify'][number] }> = {
  submit: { status: 'in_review', audit: 'submitted for review', notify: { to: 'reviewers', subject: 'Waiting for review' } },
  request_changes: { status: 'changes_requested', audit: 'changes requested', notify: { to: 'involved', subject: 'Changes requested' } },
  approve: { status: 'approved', audit: 'approved', notify: { to: 'admins', subject: 'Approved, ready to publish' } },
};

export const reviewEndpoint: PayloadHandler = async (req) => {
  const user = req.user;
  if (!user) return Response.json({ error: 'Sign in first.' }, { status: 401 });
  const id = Number(req.routeParams?.id);
  const body = (await req.json?.()) as { action?: Action; note?: string } | undefined;
  const action = body?.action;
  const note = body?.note?.trim().slice(0, 5000) ?? '';
  if (!action || !['submit', 'request_changes', 'approve', 'comment', 'publish_override'].includes(action)) return Response.json({ error: 'Unknown step.' }, { status: 400 });
  if ((action === 'request_changes' || action === 'comment' || action === 'publish_override') && !note) {
    return Response.json({ error: action === 'publish_override' ? 'Give the reason for publishing without approval.' : 'Write a comment first.' }, { status: 400 });
  }
  const doc = (await req.payload.findByID({ collection: 'items', id, draft: true, depth: 0, req, overrideAccess: false, user, disableErrors: true })) as Doc | null;
  if (!doc) return Response.json({ error: 'Item not found.' }, { status: 404 });
  const why = refuse(action, { role: user.role as Role, edited: editorIds(doc.review).includes(user.id) }, doc.review?.status ?? 'draft');
  if (why) return Response.json({ error: why }, { status: 403 });

  const shouldCommit = await initTransaction(req);
  try {
    if (action === 'publish_override') {
      req.context.overrideReason = note;
      await req.payload.update({ collection: 'items', id, data: { _status: 'published' }, req, overrideAccess: false, user });
    } else if (action !== 'comment') {
      const s = STEP[action];
      req.context.reviewStep = action === 'approve'
        ? { status: s.status, approvedBy: user.id, approvedAt: new Date().toISOString(), approvedHash: contentHash(doc) }
        : { status: s.status, approvedBy: null, approvedAt: null, approvedHash: null };
      pending(req).audit.push({ action: s.audit, detail: note || undefined });
      pending(req).notify.push(s.notify);
      await req.payload.update({ collection: 'items', id, data: {}, draft: true, req, overrideAccess: false, user });
    }
    if (note) {
      await req.payload.create({ collection: 'review-comments', data: { item: id, author: user.id, body: note, step: action }, req, overrideAccess: true });
      if (action === 'comment') {
        pending(req).notify.push({ to: 'involved', subject: 'New review comment' });
        await flush(req, doc);
      }
    }
    if (shouldCommit) await commitTransaction(req);
  } catch (e) {
    if (shouldCommit) await killTransaction(req);
    const status = e instanceof APIError ? e.status : 500;
    return Response.json({ error: e instanceof Error ? e.message : 'Something went wrong.' }, { status });
  }
  return Response.json({ ok: true });
};
