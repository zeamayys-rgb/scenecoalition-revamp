import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BASE, products } from '../../content';
import { Crumbs, ProductCard, productIcon } from '../../ui';

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props['params']) => {
  const { slug } = await params;
  return products.find((p) => p.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return p ? { title: `${p.name} | ASEAN Knowledge Hub`, description: p.tagline } : {};
}

export default async function ProductPage({ params }: Props) {
  const p = await find(params);
  if (!p) notFound();
  const index = products.indexOf(p);
  const Icon = productIcon[p.slug];
  const others = products.filter((o) => o !== p);

  return <main id="main">
    <div className="ak-band ak-band--bright"><div className="ak-wrap">
      <Crumbs trail={[['Digital Products', `${BASE}/digital-products`], [p.name]]} />
      <p className="ak-eyebrow">{Icon && <Icon aria-hidden="true" />} Product {index + 1} of {products.length} · {p.stage}</p>
      <h1>{p.name}</h1>
      <p>{p.tagline}</p>
    </div></div>

    {/* The four answers, in the same order as on the Digital Products page. */}
    <section className="ak-section" aria-label="At a glance"><div className="ak-wrap">
      <dl className="ak-facts ak-facts--row">
        <div><dt>What it is</dt><dd>{p.what}</dd></div>
        <div className="ak-facts-lead"><dt>Who leads it</dt><dd><strong>{p.lead}</strong>{p.leadNote}</dd></div>
        <div><dt>What it is for</dt><dd>{p.purpose}</dd></div>
        <div><dt>How it helps</dt><dd>{p.helps}</dd></div>
      </dl>
    </div></section>

    <section className="ak-section ak-section--alt" aria-labelledby="challenge"><div className="ak-wrap">
      <p className="ak-eyebrow">The challenge</p>
      <h2 id="challenge">{p.challenge.title}</h2>
      <p className="ak-lead" style={{ maxWidth: '70ch', marginTop: 12 }}>{p.challenge.text}</p>
      <ul className="ak-cells">{p.challenge.points.map((c) => <li key={c.title}><h3>{c.title}</h3><p className="ak-small">{c.text}</p></li>)}</ul>
    </div></section>

    <section className="ak-section" aria-labelledby="users"><div className="ak-wrap">
      <p className="ak-eyebrow">Who it is for</p>
      <h2 id="users">Who uses {p.name}</h2>
      <ul className="ak-cells">{p.users.map((u) => <li key={u.title}><h3>{u.title}</h3><p className="ak-small">{u.text}</p></li>)}</ul>
    </div></section>

    <section className="ak-section ak-section--tint" aria-labelledby="how"><div className="ak-wrap">
      <p className="ak-eyebrow">How it works</p>
      <h2 id="how">{p.how.title}</h2>
      <div className={p.how.outputs ? 'ak-inout' : undefined}>
        <div>
          {p.how.outputs && <h3 className="ak-sub">You tell it</h3>}
          <ol className="ak-numbered">{p.how.steps.map((s) => <li key={s.title}><div><strong>{s.title}</strong>{s.text && <p className="ak-small">{s.text}</p>}</div></li>)}</ol>
        </div>
        {p.how.outputs && <div>
          <h3 className="ak-sub">It provides</h3>
          <ul className="ak-cells ak-cells--stack">{p.how.outputs.map((o) => <li key={o.title}><h4>{o.title}</h4><p className="ak-small">{o.text}</p></li>)}</ul>
        </div>}
      </div>
    </div></section>

    <section className="ak-section" aria-labelledby="where"><div className="ak-wrap">
      <p className="ak-eyebrow">Where it works</p>
      <h2 id="where">{p.figures ? 'Reach so far' : 'Where it is in use'}</h2>
      {p.figures && <>
        <dl className="ak-figures">{p.figures.rows.map(([n, label]) => <div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}</dl>
        <p className="ak-meta">Source: {p.figures.source}</p>
      </>}
      <p style={{ maxWidth: '70ch', marginTop: 16 }}>{p.where}</p>
    </div></section>

    <section className="ak-section ak-section--alt" aria-labelledby="journey"><div className="ak-wrap">
      <div className="ak-heading"><h2 id="journey">The rest of the journey</h2></div>
      <div className="ak-steps">{others.map((o) => <ProductCard key={o.slug} product={o} index={products.indexOf(o)} />)}</div>
    </div></section>
  </main>;
}
