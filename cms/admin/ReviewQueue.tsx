import Link from 'next/link';
import type { ServerProps, Where } from 'payload';
import { statusLabel } from '../workflow';

// Dashboard: the in-admin notification queue (PLAN.md 3.2). Email follows once Q3 is answered.
export default async function ReviewQueue({ payload, user }: ServerProps) {
  if (!user) return null;
  const role = user.role as string;
  const find = async (where: Where, sort = '-updatedAt') =>
    (await payload.find({ collection: 'items', draft: true, where, sort, depth: 0, limit: 10, user, overrideAccess: false })).docs;

  const lists: { title: string; empty: string; docs: Awaited<ReturnType<typeof find>> }[] = [
    { title: 'My work in progress', empty: 'Nothing waiting on you.', docs: await find({ and: [{ 'review.editors': { in: [user.id] } }, { 'review.status': { in: ['draft', 'changes_requested'] } }] }) },
  ];
  if (role !== 'contributor') {
    lists.push({ title: 'Waiting for review', empty: 'Nothing to review.', docs: await find({ 'review.status': { equals: 'in_review' } }, 'updatedAt') });
  }
  if (role === 'admin') {
    lists.push({ title: 'Approved, ready to publish', empty: 'Nothing approved yet.', docs: await find({ 'review.status': { equals: 'approved' } }, 'updatedAt') });
  }
  lists.push({ title: 'Recently published', empty: 'Nothing published yet.', docs: await find({ 'review.status': { equals: 'published' } }) });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24, marginBottom: 40 }}>
      {lists.map((l) => (
        <section key={l.title} aria-labelledby={l.title}>
          <h2 id={l.title} style={{ fontSize: 18, margin: '0 0 8px' }}>{l.title} {l.docs.length > 0 && <span style={{ color: 'var(--theme-elevation-500)' }}>({l.docs.length}{l.docs.length === 10 ? '+' : ''})</span>}</h2>
          {l.docs.length === 0 ? <p style={{ margin: 0, color: 'var(--theme-elevation-500)' }}>{l.empty}</p> : (
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
              {l.docs.map((d) => (
                <li key={d.id}>
                  <Link href={`/admin/collections/items/${d.id}`}>{d.title}</Link>
                  <span style={{ color: 'var(--theme-elevation-500)', fontSize: 13 }}> · {statusLabel(d.review?.status)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
