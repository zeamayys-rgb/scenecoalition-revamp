import type { Item } from '@/payload-types';
import type { RsvpState } from '@/lib/events';
import RsvpForm from './RsvpForm';
import { Card } from './views';

// Event detail template (brief 4.3): date, place, agenda, RSVP; after the end, the recap.

const h2 = 'm-0 mb-4 p-0 text-3xl';
const link = 'font-semibold text-primary underline underline-offset-4';

export const when = (e: Item) => {
  const timeZone = e.startsAt_tz ?? 'Asia/Jakarta';
  const fmt = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone, timeZoneName: 'short' });
  const start = new Date(e.startsAt!);
  return e.endsAt ? fmt.formatRange(start, new Date(e.endsAt)) : fmt.format(start);
};

export function EventFacts({ item }: { item: Item }) {
  const rows: [string, React.ReactNode][] = [
    ['When', <><time dateTime={item.startsAt!}>{when(item)}</time><span className="block text-sm text-muted-foreground">Time zone: {(item.startsAt_tz ?? 'Asia/Jakarta').replace('_', ' ')}</span></>],
    ...(item.venue ? [['Where', item.venue] as [string, React.ReactNode]] : []),
    ...(item.onlineUrl ? [['Online', <a key="o" className={`${link} break-all`} href={item.onlineUrl} target="_blank" rel="noopener noreferrer">{new URL(item.onlineUrl).hostname}<span className="sr-only"> (opens in a new tab)</span></a>] as [string, React.ReactNode]] : []),
  ];
  return <dl className="m-0 grid max-w-[42em] grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-4 border-y border-line py-6">
    {rows.map(([k, v]) => <div key={k} className="contents"><dt className="font-semibold">{k}</dt><dd className="m-0">{v}</dd></div>)}
  </dl>;
}

export function Agenda({ item }: { item: Item }) {
  if (!item.agenda?.length) return null;
  return <section aria-labelledby="agenda">
    <h2 id="agenda" className={h2}>Agenda</h2>
    <ol className="m-0 grid list-none gap-px border border-line bg-line p-0">
      {item.agenda.map((s) => <li key={s.id} className="grid gap-x-6 gap-y-1 bg-surface p-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
        <span className="text-sm font-semibold tabular-nums text-primary">{s.time}</span>
        <div className="flex flex-col gap-1">
          <span className="font-semibold">{s.title}</span>
          {s.speaker && <span className="text-sm text-muted-foreground">{s.speaker}</span>}
          {s.description && <p className="m-0 mt-1 max-w-[65ch] text-sm">{s.description}</p>}
        </div>
      </li>)}
    </ol>
  </section>;
}

const CLOSED: Record<Exclude<RsvpState, 'open' | 'none' | 'past'>, string> = {
  closed: 'RSVPs for this event are closed.',
  full: 'This event is full. RSVPs are closed.',
};

export function Rsvp({ item, state, renderedAt }: { item: Item; state: RsvpState; renderedAt: number }) {
  if (state === 'none' || state === 'past') return null;
  const closes = item.rsvp?.closesAt;
  return <section id="rsvp" aria-labelledby="rsvp-h" className="max-w-[42em]">
    <h2 id="rsvp-h" className={h2}>RSVP</h2>
    {state === 'open'
      ? <>
        {closes && <p className="m-0 mb-6 text-sm text-muted-foreground">RSVPs close on {new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: item.startsAt_tz ?? 'Asia/Jakarta' }).format(new Date(closes))}.</p>}
        <RsvpForm event={item.id} renderedAt={renderedAt} consentText={item.rsvp!.consentText} questions={(item.rsvp?.questions ?? []).map(({ label, required, options }) => ({ label, required, options }))} />
      </>
      : <p className="m-0 rounded-card bg-surface-2 p-6">{CLOSED[state]}</p>}
  </section>;
}

// After the event: recordings and materials the editor listed, then every item that names this event.
export function Recap({ item, linked, hrefOf }: { item: Item; linked: Item[]; hrefOf: (i: Item) => string }) {
  const recordings = item.recordings ?? [];
  return <section aria-labelledby="recap" className="flex flex-col gap-6">
    <div>
      <h2 id="recap" className={h2}>From the event</h2>
      <p className="m-0 text-muted-foreground">This event has ended.{!recordings.length && !linked.length && ' Photos, recordings and materials will appear here once they are published.'}</p>
    </div>
    {recordings.length > 0 && <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {recordings.map((r) => <li key={r.id}><a className={link} href={r.url} target="_blank" rel="noopener noreferrer">{r.label}<span aria-hidden="true">&nbsp;↗</span><span className="sr-only"> (opens in a new tab)</span></a></li>)}
    </ul>}
    {linked.length > 0 && <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
      {linked.map((l) => <Card key={l.id} item={l} href={hrefOf(l)} tagHref={(tp) => `/knowledge-hub?topic=${tp.slug}`} />)}
    </div>}
  </section>;
}
