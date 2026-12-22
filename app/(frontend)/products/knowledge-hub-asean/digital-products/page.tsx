import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { productHref, products } from '../content';
import { Crumbs, leadLogo, productIcon, productLogo } from '../ui';

export const metadata: Metadata = { title: 'Digital Products | ASEAN Knowledge Hub', description: 'Three tools, one journey from idea to impact: plan a project, plant the right trees, and prove that they grow.' };

// Not a card list like the other categories. There are at most six products, so each one gets a full panel that answers
// four questions: what it is, who leads it, what it is for and how it helps. The rail on top shows the order they are used in.
export default function DigitalProducts() {
  return <main id="main">
    <div className="ak-band ak-band--bright"><div className="ak-wrap">
      <Crumbs trail={[['Digital Products']]} />
      <h1>Three tools. One journey from idea to impact.</h1>
      <p>Built for the frontline organisations of Southeast Asia, and connected so that a project can move from a feasibility study to a verified forest.</p>
    </div></div>

    <nav aria-label="The journey" className="ak-rail"><ol className="ak-wrap">
      {products.map((p, i) => <li key={p.slug}><a href={`#${p.slug}`}><span aria-hidden="true">{i + 1}</span><strong>{p.stage}</strong>{p.name}</a></li>)}
    </ol></nav>

    {products.map((p, i) => {
      const Icon = productIcon[p.slug];
      const logo = productLogo[p.slug];
      return <section key={p.slug} id={p.slug} className="ak-product" aria-labelledby={`${p.slug}-name`}><div className="ak-wrap">
        <div className="ak-product-intro">
          <span className="ak-product-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          {logo && <Image className="ak-product-logo" src={`/images/products/${logo[0]}`} alt="" width={logo[1]} height={logo[2]} unoptimized />}
          <p className="ak-eyebrow">{Icon && <Icon aria-hidden="true" />} Product {i + 1} of {products.length} · {p.stage}</p>
          <h2 id={`${p.slug}-name`}>{p.name}</h2>
          <p className="ak-lead">{p.tagline}</p>
          <Link href={productHref(p)} className="ak-btn">Explore {p.name} <ArrowRight aria-hidden="true" size={16} /></Link>
        </div>
        <dl className="ak-facts">
          <div><dt>What it is</dt><dd>{p.what}</dd></div>
          <div className="ak-facts-lead"><dt>Who leads it</dt><dd>{leadLogo[p.lead] && <Image className="ak-lead-logo" src={leadLogo[p.lead]} alt="" width={398} height={222} />}<strong>{p.lead}</strong>{p.leadNote}</dd></div>
          <div><dt>What it is for</dt><dd>{p.purpose}</dd></div>
          <div><dt>How it helps</dt><dd>{p.helps}</dd></div>
        </dl>
      </div></section>;
    })}
  </main>;
}
