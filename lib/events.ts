import type { Item } from '@/payload-types';

// Event rules shared by the event page, the RSVP action and the calendar file. No database access here.

export type RsvpState = 'none' | 'open' | 'full' | 'closed' | 'past';

type EventLike = Pick<Item, 'startsAt' | 'endsAt'> & { rsvp?: Pick<NonNullable<Item['rsvp']>, 'enabled' | 'capacity' | 'closesAt'> | null };

export const endOf = (e: EventLike) => new Date(e.endsAt ?? e.startsAt ?? 0).getTime();

// Past wins over everything: after the end the page switches to the recap (brief 4.3).
export function rsvpState(e: EventLike, taken: number, now = Date.now()): RsvpState {
  if (now > endOf(e)) return 'past';
  if (!e.rsvp?.enabled) return 'none';
  if (now > new Date(e.rsvp.closesAt ?? e.startsAt ?? 0).getTime()) return 'closed';
  if (e.rsvp.capacity && taken >= e.rsvp.capacity) return 'full';
  return 'open';
}

// --- iCalendar (RFC 5545) --------------------------------------------------------------------

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, (m) => `\\${m}`);
const enc = new TextEncoder();
// Lines longer than 75 bytes continue on the next line after a space.
const fold = (line: string) => {
  const out: string[] = [];
  let cur = '';
  for (const ch of line) {
    if (enc.encode(cur + ch).length > 75) { out.push(cur); cur = ' '; }
    cur += ch;
  }
  return [...out, cur].join('\r\n');
};

export function ics(e: Pick<Item, 'id' | 'title' | 'summary' | 'startsAt' | 'endsAt' | 'venue' | 'onlineUrl'>, url: string) {
  const start = new Date(e.startsAt!);
  const end = e.endsAt ? new Date(e.endsAt) : new Date(start.getTime() + 3_600_000);
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SCeNe Coalition//Knowledge Hub//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:event-${e.id}@scenecoalition.org`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(e.title)}`,
    `DESCRIPTION:${esc([e.summary, e.onlineUrl && `Join online: ${e.onlineUrl}`, url].filter(Boolean).join('\n\n'))}`,
    ...(e.venue || e.onlineUrl ? [`LOCATION:${esc(e.venue || e.onlineUrl!)}`] : []),
    `URL:${url}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}
