import type { Endpoint, Payload } from 'payload';
import { cronAllowed } from './cron';

// Deletes RSVP entries (names, emails, answers) 90 days after their event ends and keeps the count on the event
// (PLAN.md section 6; 90 days still to be confirmed, Q10). Run daily by the "rsvp-retention" schedule in vercel.json,
// or by hand with `npm run rsvp:retention`.
const DAYS = 90;

export async function deleteOldRsvps(payload: Payload) {
  const cutoff = new Date(Date.now() - DAYS * 86_400_000).toISOString();
  const { docs: events } = await payload.find({
    collection: 'items', depth: 0, pagination: false,
    where: { and: [{ template: { equals: 'event' } }, { or: [{ endsAt: { less_than: cutoff } }, { and: [{ endsAt: { exists: false } }, { startsAt: { less_than: cutoff } }] }] }] },
  });
  let total = 0;
  for (const e of events) {
    const { docs } = await payload.delete({ collection: 'rsvps', where: { event: { equals: e.id } } });
    if (!docs.length) continue;
    total += docs.length;
    await payload.update({ collection: 'items', id: e.id, data: { rsvp: { ...e.rsvp, archivedCount: (e.rsvp?.archivedCount ?? 0) + docs.length } } });
  }
  const message = `RSVP retention: deleted ${total} entries from events that ended before ${cutoff.slice(0, 10)}.`;
  payload.logger.info(message);
  return message;
}

export const retentionEndpoint: Endpoint = {
  path: '/rsvp-retention',
  method: 'get',
  handler: async (req) => {
    if (!cronAllowed(req.headers)) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    return Response.json({ message: await deleteOldRsvps(req.payload) });
  },
};
