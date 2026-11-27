import Link from 'next/link';
import type { UIFieldServerProps } from 'payload';
import { dayOf, daysAgo } from '../../lib/analytics';
import { totals } from '../stats';

// Numbers tab on each item (brief 5.4): this item's counts for the last 30 days and since tracking began.
const LABELS: [string, string][] = [['pageview', 'Page views'], ['download', 'Downloads'], ['video_play', 'Video plays'], ['gallery_open', 'Gallery opens'], ['rsvp', 'RSVPs']];

export default async function ItemNumbers({ id, payload }: UIFieldServerProps) {
  if (!id) return <p style={{ color: 'var(--theme-elevation-500)' }}>Numbers appear once the item is published and visited.</p>;
  const today = dayOf();
  const [recent, all] = await Promise.all([
    totals(payload, daysAgo(29), today, Number(id)),
    totals(payload, '2000-01-01', today, Number(id)),
  ]);
  const n = (rows: typeof all, m: string) => rows.filter((r) => r.metric === m).reduce((s, r) => s + r.n, 0);
  const shown = LABELS.filter(([m]) => n(all, m) > 0 || m === 'pageview');
  const cell = { padding: '8px 16px 8px 0', borderBottom: '1px solid var(--theme-elevation-100)' } as const;
  const num = { ...cell, textAlign: 'right', fontVariantNumeric: 'tabular-nums' } as const;
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 560, margin: '8px 0 32px' }}>
      <table style={{ borderCollapse: 'collapse' }}>
        <thead><tr><th scope="col" style={{ ...cell, textAlign: 'left' }}>Measure</th><th scope="col" style={num}>Last 30 days</th><th scope="col" style={num}>All time</th></tr></thead>
        <tbody>{shown.map(([m, label]) => <tr key={m}><th scope="row" style={{ ...cell, textAlign: 'left', fontWeight: 400 }}>{label}</th><td style={num}>{n(recent, m)}</td><td style={num}>{n(all, m)}</td></tr>)}</tbody>
      </table>
      <p style={{ margin: 0, color: 'var(--theme-elevation-500)', fontSize: 13 }}>Counted without cookies; each view counts. <Link href="/admin/analytics">All analytics</Link></p>
    </div>
  );
}
