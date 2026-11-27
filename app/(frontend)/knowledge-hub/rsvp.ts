'use server';

import config from '@payload-config';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { getPayload } from 'payload';
import { record } from '@/cms/stats';
import { sendEmail } from '@/lib/email';
import { refreshHubPages } from '@/lib/revalidate';
import { ics, rsvpState } from '@/lib/events';
import { hrefOf, SITE, taxonomies } from '@/lib/hub';

export type RsvpResult = { ok?: boolean; error?: string; fields?: Record<string, string> };

const CLOSED = { none: 'This event does not take RSVPs.', closed: 'RSVPs for this event are closed.', full: 'This event is full.', past: 'This event has ended.' };
const MIN_MS = 3000; // faster than a person can fill the form
const PER_IP_PER_HOUR = 5;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Spam protection (PLAN.md section 6): honeypot, minimum fill time, per-IP limit. Turnstile can be added later.
export async function submitRsvp(_: RsvpResult, form: FormData): Promise<RsvpResult> {
  const fields = Object.fromEntries([...form].filter((e): e is [string, string] => typeof e[1] === 'string' && !e[0].startsWith('$')));
  const fail = (error: string): RsvpResult => ({ error, fields });
  if (fields.website) return { ok: true }; // honeypot: a bot learns nothing
  if (Date.now() - Number(fields.t) < MIN_MS) return fail('That was very quick. Please check your details and send again.');

  const payload = await getPayload({ config });
  const id = Number(fields.event);
  const event = id ? await payload.findByID({ collection: 'items', id, depth: 0, overrideAccess: false, disableErrors: true }) : null;
  if (!event || event.template !== 'event') return fail('This event could not be found.');
  const taken = (await payload.count({ collection: 'rsvps', where: { event: { equals: id } } })).totalDocs;
  const state = rsvpState(event, taken);
  if (state !== 'open') return fail(CLOSED[state]);

  const name = fields.name?.trim().slice(0, 200);
  const email = fields.email?.trim().toLowerCase().slice(0, 200);
  if (!name) return fail('Enter your name.');
  if (!email || !EMAIL.test(email)) return fail('Enter an email address, like name@example.org.');
  const answers = [];
  for (const [i, q] of (event.rsvp?.questions ?? []).entries()) {
    const answer = fields[`q${i}`]?.trim().slice(0, 2000) ?? '';
    const options = q.options?.split('\n').map((o) => o.trim()).filter(Boolean);
    if (q.required && !answer) return fail(`Answer “${q.label}”.`);
    if (answer && options?.length && !options.includes(answer)) return fail(`Choose one of the options for “${q.label}”.`);
    answers.push({ question: q.label, answer });
  }
  if (fields.consent !== 'yes') return fail('Tick the consent box to RSVP.');

  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const ipHash = createHash('sha256').update(`${process.env.PAYLOAD_SECRET}:${ip}`).digest('hex');
  const recent = await payload.count({ collection: 'rsvps', where: { and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: new Date(Date.now() - 3_600_000).toISOString() } }] } });
  if (recent.totalDocs >= PER_IP_PER_HOUR) return fail('Too many RSVPs from this connection. Please try again in an hour.');

  // ponytail: count-then-create can overshoot capacity by a place or two under a burst; add a row lock if events ever sell out in seconds.
  // Already registered: same answer as a new RSVP, so the form never reveals who is on the list.
  const existing = await payload.count({ collection: 'rsvps', where: { and: [{ event: { equals: id } }, { email: { equals: email } }] } });
  if (!existing.totalDocs) {
    await payload.create({ collection: 'rsvps', data: { event: id, name, email, organisation: fields.organisation?.trim().slice(0, 200), answers, consent: true, consentText: event.rsvp?.consentText, ipHash } });
    await record(payload, [{ m: 'rsvp', k: String(id), item: id }]); // a count only; kept after the RSVP itself is deleted
    if (event.rsvp?.capacity) refreshHubPages(); // the cached page must show "full" once it is
  }

  const url = SITE + hrefOf(event, await taxonomies());
  const when = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeStyle: 'short', timeZone: event.startsAt_tz ?? 'Asia/Jakarta' }).format(new Date(event.startsAt!));
  await sendEmail({
    to: email,
    subject: `RSVP confirmed: ${event.title}`,
    text: [`Hello ${name},`, `Thank you for your RSVP to ${event.title}.`, `When: ${when} (${event.startsAt_tz ?? 'Asia/Jakarta'})`,
      event.venue && `Where: ${event.venue}`, event.onlineUrl && `Online: ${event.onlineUrl}`, `Event page: ${url}`,
      'The attached calendar file adds the event to your calendar.', 'SCeNe Coalition'].filter(Boolean).join('\n\n'),
    attachments: [{ filename: 'event.ics', content: ics(event, url), contentType: 'text/calendar; charset=utf-8; method=PUBLISH' }],
  });
  return { ok: true };
}
