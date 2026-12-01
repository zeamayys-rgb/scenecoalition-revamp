import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BASE, categories, formatWhen, items, newest } from '../../content';
import { Crumbs, ItemCard, Thumb } from '../../ui';

type Props = { params: Promise<{ category: string; slug: string }> };
const find = async (params: Props['params']) => {
  const { category, slug } = await params;
  return items.find((i) => i.category === category && i.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await find(params);
  return item ? { title: `${item.title} | ASEAN Knowledge Hub`, description: item.summary } : {};
}

// What the list of points is called, and what the item's main action would be, per category.
const copy = {
  publications: ['Key points', 'Download PDF'], articles: ['In brief', ''], events: ['Programme', 'Register'], gallery: ['In this collection', 'Open collection'],
} as const;

export default async function Detail({ params }: Props) {
  const item = await find(params);
  if (!item) notFound();
  const category = categories.find((c) => c.slug === item.category)!;
  const [pointsTitle, action] = copy[item.category];
  const related = newest(items.filter((i) => i.category === item.category && i.slug !== item.slug)).slice(0, 3);

  return <main id="main">
    <div className="ak-band"><div className="ak-wrap">
      <Crumbs trail={[[category.name, `${BASE}/${category.slug}`], [item.title]]} />
      <span className="ak-tag">{item.type}</span>
      <h1>{item.title}</h1>
      <p>{formatWhen(item)}{item.place && ` · ${item.place}`} · {item.org}</p>
    </div></div>
    <section className="ak-section"><div className="ak-wrap ak-article">
      <div>
        <p className="ak-lead">{item.summary}</p>
        <h2 className="ak-sub">{pointsTitle}</h2>
        <ul className="ak-points">{item.points.map((p) => <li key={p}>{p}</li>)}</ul>
        {action && <p style={{ marginTop: 32 }}>
          {/* Sample item: there is no file, form or album behind it yet. */}
          <button type="button" className="ak-btn" disabled>{action}</button>
          <span className="ak-meta" style={{ marginLeft: 12 }}>Not available in the preview.</span>
        </p>}
      </div>
      <aside className="ak-card"><Thumb item={item} /><dl className="ak-card-body ak-defs">
        <dt>Type</dt><dd>{item.type}</dd>
        <dt>{item.category === 'events' ? 'When' : 'Date'}</dt><dd>{formatWhen(item)}</dd>
        {item.place && <><dt>Where</dt><dd>{item.place}</dd></>}
        <dt>From</dt><dd>{item.org}</dd>
      </dl></aside>
    </div></section>
    {related.length > 0 && <section className="ak-section ak-section--alt" aria-labelledby="related"><div className="ak-wrap">
      <div className="ak-heading"><h2 id="related">More {category.name.toLowerCase()}</h2></div>
      <div className="ak-grid">{related.map((i) => <ItemCard key={i.slug} item={i} />)}</div>
    </div></section>}
  </main>;
}
