// Self-check for lib/events.ts: `npx tsx lib/events.check.ts` (exits silently when everything holds).
import assert from 'node:assert/strict';
import { ics, rsvpState } from './events';

const d = (s: string) => new Date(s).getTime();
const e = { startsAt: '2026-12-10T02:00:00Z', endsAt: '2026-12-10T09:00:00Z', rsvp: { enabled: true, capacity: 2, closesAt: '2026-12-07T02:00:00Z' } };
assert.equal(rsvpState(e, 0, d('2026-12-01')), 'open');
assert.equal(rsvpState(e, 2, d('2026-12-01')), 'full');
assert.equal(rsvpState(e, 0, d('2026-12-08')), 'closed');
assert.equal(rsvpState({ ...e, rsvp: { ...e.rsvp, closesAt: null } }, 0, d('2026-12-08')), 'open'); // closes at the start by default
assert.equal(rsvpState(e, 0, d('2026-12-11')), 'past');
assert.equal(rsvpState({ ...e, rsvp: { enabled: false } }, 0, d('2026-12-01')), 'none');

const cal = ics({ id: 7, title: 'Clinic; part 1, Jakarta', summary: 'x'.repeat(200), startsAt: e.startsAt, endsAt: e.endsAt, venue: 'Jakarta', onlineUrl: null }, 'https://scenecoalition.org/e');
assert.match(cal, /DTSTART:20261210T020000Z\r\n/);
assert.ok(cal.includes('SUMMARY:Clinic\\; part 1\\, Jakarta\r\n'), 'commas and semicolons escaped');
assert.ok(cal.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75), 'lines fold at 75 bytes');
