import Link from 'next/link';
import type { UIFieldServerProps } from 'payload';

// On the event form: how many people have RSVP'd, with links to the list and the CSV. Admins only (brief 5.5).
export default async function RsvpSummary({ id, payload, req, data }: UIFieldServerProps) {
  if (!id) return null;
  if (req.user?.role !== 'admin') return <p style={{ color: 'var(--theme-elevation-500)' }}>Only Admins can see who has RSVP&apos;d.</p>;
  const { totalDocs } = await payload.count({ collection: 'rsvps', where: { event: { equals: id } }, req });
  const archived = (data?.rsvp?.archivedCount as number | undefined) ?? 0;
  const capacity = data?.rsvp?.capacity as number | undefined;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', margin: '8px 0 24px' }}>
      <strong>{totalDocs} {totalDocs === 1 ? 'RSVP' : 'RSVPs'}{capacity ? ` of ${capacity} places` : ''}{archived ? ` (+${archived} deleted after retention)` : ''}</strong>
      <Link href={`/admin/collections/rsvps?where[event][equals]=${id}`}>View attendee list</Link>
      {totalDocs > 0 && <a href={`/api/rsvps/export.csv?event=${id}`} download>Download CSV</a>}
    </div>
  );
}
