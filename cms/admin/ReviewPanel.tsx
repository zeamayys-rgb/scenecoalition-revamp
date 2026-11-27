import Link from 'next/link';
import type { UIFieldServerProps } from 'payload';
import { refuse, statusLabel, type Action, type Role, type Status } from '../workflow';
import ReviewActions from './ReviewActions';

const muted = { color: 'var(--theme-elevation-500)' };
const when = (d: string) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(new Date(d));
const STEP_LABEL: Record<string, string> = { submit: 'Submitted for review', request_changes: 'Requested changes', approve: 'Approved', comment: 'Commented', publish_override: 'Published without approval' };

// Review tab: status, who may do what next, and the comment thread (brief 5.3).
export default async function ReviewPanel({ id, payload, req }: UIFieldServerProps) {
  if (!id || !req.user) return <p style={muted}>Save the item first. Then you can submit it for review here.</p>;
  const item = await payload.findByID({ collection: 'items', id, draft: true, depth: 1, req, overrideAccess: false });
  const status = (item.review?.status ?? 'draft') as Status;
  const editors = (item.review?.editors ?? []).filter((e) => typeof e === 'object');
  const edited = editors.some((e) => e.id === req.user!.id);
  const role = req.user.role as Role;
  const actions = (['approve', 'submit', 'request_changes', 'publish_override'] as Action[]).filter((a) => !refuse(a, { role, edited }, status));
  const approveBlocked = role !== 'contributor' && status === 'in_review' && edited;
  const { docs: comments } = await payload.find({ collection: 'review-comments', where: { item: { equals: id } }, depth: 1, pagination: false, req });
  const approver = typeof item.review?.approvedBy === 'object' ? item.review.approvedBy : null;

  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 720, margin: '8px 0 32px' }}>
      <div>
        <p style={{ margin: 0, fontSize: 18 }}><strong>Status: {statusLabel(status)}</strong></p>
        {approver && status === 'approved' && <p style={{ margin: '4px 0 0', ...muted }}>Approved by {approver.name}{item.review?.approvedAt && ` on ${when(item.review.approvedAt)}`}.</p>}
        {editors.length > 0 && <p style={{ margin: '4px 0 0', ...muted }}>Edited since last publish by {editors.map((e) => e.name).join(', ')}. They cannot approve this version.</p>}
        {approveBlocked && <p style={{ margin: '4px 0 0' }}>You edited this version, so another Reviewer or an Admin must approve it.</p>}
        {status === 'approved' && role === 'admin' && <p style={{ margin: '4px 0 0' }}>Ready to publish: use Publish, or the arrow next to it to schedule. Any edit now clears the approval.</p>}
      </div>
      <ReviewActions id={Number(id)} actions={actions} />
      <div>
        <h3 style={{ margin: '0 0 8px' }}>Comments and steps</h3>
        {comments.length === 0 ? <p style={muted}>No comments yet.</p> : (
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 12 }}>
            {comments.map((c) => (
              <li key={c.id} style={{ borderLeft: '3px solid var(--theme-elevation-150)', paddingLeft: 12 }}>
                <p style={{ margin: 0, ...muted, fontSize: 13 }}>
                  {c.author && typeof c.author === 'object' ? c.author.name : 'Someone'} · {STEP_LABEL[c.step ?? 'comment'] ?? 'Commented'} · {when(c.createdAt)}
                </p>
                <p style={{ margin: '4px 0 0', whiteSpace: 'pre-wrap' }}>{c.body}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
      <p style={{ margin: 0 }}><Link href={`/admin/collections/items/${id}/versions`}>Compare versions and restore</Link></p>
    </div>
  );
}
