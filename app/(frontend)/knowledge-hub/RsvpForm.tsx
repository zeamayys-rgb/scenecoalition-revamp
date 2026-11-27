'use client';

import { useActionState, useEffect, useRef } from 'react';
import { type RsvpResult, submitRsvp } from './rsvp';

type Question = { label: string; required?: boolean | null; options?: string | null };

// Uses the site's global form styles (labels wrap their inputs, two columns, `.wide` spans both).
// Works without JavaScript: the server action re-renders the page with the result.
export default function RsvpForm({ event, questions, consentText }: { event: number; questions: Question[]; consentText: string }) {
  const [state, action, pending] = useActionState<RsvpResult, FormData>(submitRsvp, {});
  const message = useRef<HTMLDivElement>(null);
  const shownAt = useRef<HTMLInputElement>(null);
  // Spam check: when the form appeared in this browser (the page itself is cached, so its render time would be stale).
  useEffect(() => { if (shownAt.current) shownAt.current.value = String(Date.now()); }, []);
  useEffect(() => { if (state.ok || state.error) message.current?.focus(); }, [state]);
  const f = state.fields ?? {};

  if (state.ok) return <div ref={message} tabIndex={-1} role="status" className="rounded-card border border-primary bg-primary-tint p-6 text-primary-deep">
    <p className="m-0 font-display text-2xl font-semibold">Thank you, you&apos;re on the list.</p>
    <p className="m-0 mt-2">We&apos;ll send a confirmation with a calendar file to the email address you gave.</p>
  </div>;

  return <form action={action} className="max-[600px]:grid-cols-1">
    {state.error && <div ref={message} tabIndex={-1} role="alert" className="wide rounded-card border-l-4 border-destructive bg-surface-2 p-4 text-sm">{state.error}</div>}
    <input type="hidden" name="event" value={event} />
    <input type="hidden" name="t" ref={shownAt} defaultValue="0" />
    {/* Honeypot: hidden from people and screen readers; bots that fill every field are ignored. */}
    <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <label>Name<input type="text" name="name" required autoComplete="name" defaultValue={f.name} /></label>
    <label>Email<input type="email" name="email" required autoComplete="email" defaultValue={f.email} /></label>
    <label className="wide">Organisation <span className="font-normal text-muted-foreground">(optional)</span><input type="text" name="organisation" autoComplete="organization" defaultValue={f.organisation} /></label>
    {questions.map((q, i) => {
      const options = q.options?.split('\n').map((o) => o.trim()).filter(Boolean);
      const label = <>{q.label}{!q.required && <span className="font-normal text-muted-foreground"> (optional)</span>}</>;
      return <label key={i} className="wide">{label}
        {options?.length
          // key: React's form reset after an action clears a select's choice; remounting restores the returned answer.
          ? <select key={f[`q${i}`]} name={`q${i}`} required={Boolean(q.required)} defaultValue={f[`q${i}`] ?? ''}><option value="" disabled={Boolean(q.required)}>Choose one</option>{options.map((o) => <option key={o}>{o}</option>)}</select>
          : <input type="text" name={`q${i}`} required={Boolean(q.required)} defaultValue={f[`q${i}`]} />}
      </label>;
    })}
    <label className="wide flex items-start gap-3 font-normal">
      <input type="checkbox" name="consent" value="yes" required defaultChecked={f.consent === 'yes'} className="m-0 mt-1 size-4 shrink-0 p-0 accent-primary" />
      <span className="text-sm leading-relaxed">{consentText}</span>
    </label>
    <button type="submit" className="button button-primary" disabled={pending}>{pending ? 'Sending…' : 'Send RSVP'}</button>
  </form>;
}
