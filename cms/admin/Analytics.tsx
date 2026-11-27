import { DefaultTemplate } from '@payloadcms/next/templates';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { AdminViewServerProps } from 'payload';
import { dayOf, daysAgo } from '../../lib/analytics';
import { taxonomies } from '../../lib/hub';
import { totals } from '../stats';

// /admin/analytics — first-party numbers for a date range (brief 5.4). All roles can see it.
// Unique visitors need an identifier, so they come from GA4 once Q9 is answered; here everything is a count.

type Row = { metric: string; key: string; item: number | null; n: number };
const muted = { color: 'var(--theme-elevation-500)' } as const;
const cell = { padding: '6px 12px 6px 0', borderBottom: '1px solid var(--theme-elevation-100)', verticalAlign: 'top' } as const;
const num = { ...cell, textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const;
const valid = (s: unknown) => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : undefined);

function Table({ title, head, rows, empty = 'Nothing recorded in this period.', limit = 10 }: { title: string; head: string; rows: [React.ReactNode, number][]; empty?: string; limit?: number }) {
  return (
    <section style={{ minWidth: 0 }}>
      <h2 style={{ fontSize: 18, margin: '0 0 8px' }}>{title}</h2>
      {rows.length === 0 ? <p style={muted}>{empty}</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead><tr><th scope="col" style={{ ...cell, textAlign: 'left' }}>{head}</th><th scope="col" style={num}>Count</th></tr></thead>
          <tbody>{rows.slice(0, limit).map(([label, n], i) => <tr key={i}><td style={{ ...cell, wordBreak: 'break-word' }}>{label}</td><td style={num}>{n.toLocaleString('en-GB')}</td></tr>)}</tbody>
        </table>
      )}
    </section>
  );
}

export default async function Analytics({ initPageResult, searchParams }: AdminViewServerProps) {
  const { req, visibleEntities, permissions, locale } = initPageResult;
  const { payload, user, i18n } = req;
  if (!user) redirect('/admin/login?redirect=/admin/analytics');

  const to = valid(searchParams?.to) ?? dayOf();
  const from = valid(searchParams?.from) ?? daysAgo(29);
  const rows = await totals(payload, from, to);
  const of = (m: string) => rows.filter((r) => r.metric === m);
  const sum = (list: Row[]) => list.reduce((s, r) => s + r.n, 0);

  // Titles for every item and file that appears in the numbers.
  const itemIds = [...new Set(rows.map((r) => r.item).filter((x): x is number => Boolean(x)))];
  const docIds = [...new Set(of('download').map((r) => Number(r.key)))];
  const items = itemIds.length ? (await payload.find({ collection: 'items', where: { id: { in: itemIds } }, depth: 0, pagination: false, draft: true, req })).docs : [];
  const docs = docIds.length ? (await payload.find({ collection: 'documents', where: { id: { in: docIds } }, depth: 0, pagination: false, req })).docs : [];
  const tx = await taxonomies();
  const itemById = new Map(items.map((i) => [i.id, i]));
  const itemLink = (id: number | null, fallback: string) => {
    const i = id ? itemById.get(id) : undefined;
    return i ? <Link href={`/admin/collections/items/${i.id}`}>{i.title}</Link> : <span>{fallback}</span>;
  };
  const byItem = (list: Row[]) => {
    const m = new Map<number, number>();
    for (const r of list) if (r.item) m.set(r.item, (m.get(r.item) ?? 0) + r.n);
    return [...m].sort((a, b) => b[1] - a[1]);
  };

  const views = of('pageview');
  const hubViews = views.filter((r) => r.key.startsWith('/knowledge-hub'));
  const itemViews = byItem(views);
  const tiles: [string, number][] = [
    ['Page views, whole site', sum(views)], ['Page views, Knowledge Hub', sum(hubViews)], ['Downloads', sum(of('download'))],
    ['Searches', sum(of('search')) + sum(of('search_empty'))], ['Video plays', sum(of('video_play'))], ['Gallery opens', sum(of('gallery_open'))],
    ['Links to other sites', sum(of('outbound'))], ['RSVPs', sum(of('rsvp'))],
  ];
  const range = (n: number) => `/admin/analytics?from=${daysAgo(n - 1)}&to=${dayOf()}`;

  return (
    <DefaultTemplate i18n={i18n} locale={locale} params={{}} payload={payload} permissions={permissions} searchParams={searchParams} user={user} visibleEntities={visibleEntities}>
      <div className="gutter--left gutter--right" style={{ paddingTop: 32, paddingBottom: 64, display: 'grid', gap: 40 }}>
        <header style={{ display: 'grid', gap: 12 }}>
          <h1 style={{ margin: 0 }}>Analytics</h1>
          <p style={{ margin: 0, ...muted, maxWidth: '70ch' }}>
            Counts from this site, without cookies or personal data. Each page view counts, so one person reading three pages is three views.
            Unique visitors will come from Google Analytics once it is connected.
          </p>
          <form method="get" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'end' }}>
            <label style={{ display: 'grid', gap: 4 }}>From<input type="date" name="from" defaultValue={from} max={to} required /></label>
            <label style={{ display: 'grid', gap: 4 }}>To<input type="date" name="to" defaultValue={to} min={from} required /></label>
            <button type="submit" className="btn btn--style-primary btn--size-small" style={{ margin: 0 }}>Show</button>
            <span style={muted}>or the last <Link href={range(7)}>7</Link>, <Link href={range(30)}>30</Link> or <Link href={range(90)}>90 days</Link></span>
          </form>
        </header>

        <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16, margin: 0 }}>
          {tiles.map(([label, n]) => (
            <div key={label} style={{ border: '1px solid var(--theme-elevation-150)', borderRadius: 'var(--style-radius-m)', padding: 16 }}>
              <dt style={{ ...muted, fontSize: 13 }}>{label}</dt>
              <dd style={{ margin: '4px 0 0', fontSize: 28, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{n.toLocaleString('en-GB')}</dd>
            </div>
          ))}
        </dl>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 40 }}>
          <Table title="Top content" head="Item" rows={itemViews.map(([id, n]) => [itemLink(id, `Item ${id}`), n])} />
          {tx.categories.map((c) => {
            const list = itemViews.filter(([id]) => { const i = itemById.get(id); return i && tx.categoryOf(typeof i.type === 'object' ? i.type.id : i.type)?.id === c.id; });
            return <Table key={c.id} title={`Top in ${c.name}`} head="Item" limit={5} rows={list.map(([id, n]) => [itemLink(id, `Item ${id}`), n])} />;
          })}
          <Table title="Top pages, whole site" head="Page" rows={views.map((r) => [<a key={r.key} href={r.key} target="_blank" rel="noopener noreferrer">{r.key}</a>, r.n])} />
          <Table title="Downloads per publication" head="Publication" rows={byItem(of('download')).map(([id, n]) => [itemLink(id, `Item ${id}`), n])} />
          <Table title="Downloads per file" head="File" rows={of('download').map((r) => [docs.find((d) => d.id === Number(r.key))?.filename ?? `File ${r.key} (deleted)`, r.n])} />
          <Table title="Search terms" head="Term" rows={of('search').map((r) => [r.key, r.n])} />
          <Table title="Searches with no results" head="Term" rows={of('search_empty').map((r) => [r.key, r.n])} empty="Every search found something." />
          <Table title="Filters used" head="Filter" rows={of('filter').map((r) => { const [f, v] = r.key.split('='); return [`${f}: ${v}`, r.n]; })} />
          <Table title="Video plays" head="Item" rows={byItem(of('video_play')).map(([id, n]) => [itemLink(id, `Item ${id}`), n])} />
          <Table title="Gallery opens" head="Album" rows={byItem(of('gallery_open')).map(([id, n]) => [itemLink(id, `Item ${id}`), n])} />
          <Table title="Links to other sites" head="Link" rows={of('outbound').map((r) => [r.key, r.n])} />
          <Table title="RSVPs per event" head="Event" rows={of('rsvp').map((r) => [itemLink(Number(r.key), `Event ${r.key} (deleted)`), r.n])} />
          <Table title="Where visits come from" head="Source" rows={of('landing').map((r) => [r.key === 'direct' ? 'Direct or unknown' : r.key, r.n])} />
          <Table title="Visitor countries" head="Country" rows={of('country').map((r) => [new Intl.DisplayNames(['en'], { type: 'region' }).of(r.key) ?? r.key, r.n])} empty="Countries are recorded once the site is hosted (the host supplies them)." />
        </div>
        <p style={{ margin: 0, ...muted }}>Each item&apos;s own numbers are on its Numbers tab.</p>
      </div>
    </DefaultTemplate>
  );
}
