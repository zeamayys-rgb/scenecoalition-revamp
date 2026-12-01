import type { Metadata } from 'next';
import Image from 'next/image';
import { products } from '../content';
import { colors, contrast } from '../tokens';
import { ProductCard, productIcon } from '../ui';

// Internal reference for the ASEAN Knowledge Hub, for approval before the hub itself is built. Not linked from anywhere, not indexed.
// All titles, dates and labels on this page are placeholders, not real content.
export const metadata: Metadata = { title: 'Design system | ASEAN Knowledge Hub', robots: { index: false, follow: false } };

const WHITE = '#ffffff';
const INK = colors.find((c) => c.name === 'ink')!.hex;
// What a contrast ratio allows under WCAG 2.2 AA.
const grade = (r: number) => (r >= 4.5 ? 'AA, any text' : r >= 3 ? 'Large text and icons only' : 'No text');
const spacing = [4, 8, 12, 16, 24, 32, 48, 72];
const EMBLEM = '/images/asean-emblem.png';
// The product components are shown with the first real product, so this page cannot drift from the Digital Products pages.
const demo = products[0];
const DemoIcon = productIcon[demo.slug];
const type = [
  ['h1', 'Rubik 600 · 28–40px / 1.25', 'Knowledge Hub'],
  ['h2', 'Rubik 700 · 28px / 1.2', 'Publications and reports'],
  ['h3', 'Rubik 700 · 22px / 1.3', 'Latest additions'],
  ['h4', 'Rubik 600 · 18px / 1.35', 'Sample publication title'],
] as const;

function Section({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return <section className="ak-ds-section"><div className="ak-wrap"><h2>{title}</h2><p>{intro}</p>{children}</div></section>;
}

export default function AseanDesignSystem() {
  return <>
    <main id="main">
      <div className="ak-band"><div className="ak-wrap">
        <h1>Design system</h1>
        <p>Colours, type and components for the ASEAN Knowledge Hub. It is separate from the SCeNe Coalition brand: no SCeNe green, logo or typefaces appear inside this module.</p>
      </div></div>

      <Section title="Colour" intro="Navy carries the brand, blue marks what can be clicked, red is a signal used sparingly. Ratios are worked out from the token values on this page: white text on the dark colours, the text colour on the light ones.">
        <ul className="ak-ds-swatches" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
          {colors.map((c) => {
            // Dark colours are judged with white text on them, light ones with the text colour on them.
            const [withWhite, withInk] = [contrast(c.hex, WHITE), contrast(c.hex, INK)];
            const [pair, r] = withWhite >= withInk ? ['With white', withWhite] : ['With text colour', withInk];
            return <li key={c.name}>
              <div className="ak-ds-chip" style={{ background: `var(--${c.name})` }} />
              <strong className="ak-small">{c.label}</strong>
              <code style={{ display: 'block' }}>--{c.name} · {c.hex}{c.source === 'derived' && ' · derived'}</code>
              <p className="ak-meta">{c.use}</p>
              <dl><dt>{pair}</dt><dd>{r.toFixed(1)}:1 · {grade(r)}</dd></dl>
            </li>;
          })}
        </ul>
        <p className="ak-meta" style={{ marginTop: 24 }}>“Derived” means the value is ours and does not appear on asean.org. Every other value was read from asean.org on 1 December 2026.</p>
      </Section>

      <Section title="Emblem" intro="The ASEAN emblem sits to the left of the hub name in the header and links to the hub home. It is always shown whole, in its own colours, on white or a light surface.">
        <div className="ak-ds-emblem">
          {[96, 48, 32].map((s) => <figure key={s}><Image src={EMBLEM} alt={s === 96 ? 'ASEAN emblem' : ''} width={s} height={s} /><figcaption className="ak-ds-code">{s}px{s === 48 && ' · header'}{s === 32 && ' · minimum'}</figcaption></figure>)}
          <figure><div className="ak-ds-clear"><Image src={EMBLEM} alt="" width={48} height={48} style={{ margin: 0 }} /></div><figcaption className="ak-ds-code">Clear space · half its width</figcaption></figure>
        </div>
        <p className="ak-meta" style={{ marginTop: 24 }}>The sizes and clear space above are this hub’s own working rules, not ASEAN’s. Check them against the official ASEAN emblem guidelines. The file is a 352px PNG: ask ASEAN for the vector file before launch.</p>
      </Section>

      <Section title="Typography" intro="Rubik for headings and Arial for text, as on asean.org. Body text is 16px here; asean.org sets it at 14px, which is small for long reading.">
        <div className="ak-ds-type">
          {type.map(([Tag, spec, sample]) => <div key={Tag}><Tag>{sample}</Tag><span className="ak-ds-code">{Tag} · {spec}</span></div>)}
          <div><p>Body text. Resources in this hub are written for policymakers and practitioners across the region, so sentences stay short and plain.</p><span className="ak-ds-code">p · Arial 400 · 16px / 1.6</span></div>
          <div><p className="ak-small">Small text, for card summaries and form hints.</p><span className="ak-ds-code">.ak-small · Arial 400 · 14px / 1.6</span></div>
          <div><p className="ak-meta">1 December 2026 · Report · PDF</p><span className="ak-ds-code">.ak-meta · Arial 400 · 13px · muted</span></div>
        </div>
      </Section>

      <Section title="Shape and spacing" intro="Corners are 3px everywhere and tags are 2px. There are no pills and no shadows: edges are drawn with a 1px stroke.">
        <div className="ak-ds-row" style={{ alignItems: 'flex-end' }}>
          {spacing.map((s) => <div key={s} style={{ textAlign: 'center' }}><div style={{ width: s, height: s, background: 'var(--primary)' }} /><span className="ak-ds-code">{s}</span></div>)}
        </div>
        <p className="ak-meta" style={{ marginTop: 16 }}>Spacing steps in pixels. Content is capped at 1200px wide with a 16–40px gutter.</p>
      </Section>

      <section id="components" className="ak-ds-section"><div className="ak-wrap">
        <h2>Components</h2>
        <p>The header, footer and title band on this page are components too. Titles and dates below are placeholders.</p>

        <h3 className="ak-ds-sub">Buttons and links</h3>
        <div className="ak-ds-row">
          <button type="button" className="ak-btn">Download report</button>
          <button type="button" className="ak-btn ak-btn--outline">View all</button>
          <button type="button" className="ak-btn" disabled>Unavailable</button>
          <a href="#components" className="ak-link">A link in running text</a>
        </div>

        <h3 className="ak-ds-sub">Tags</h3>
        <div className="ak-ds-row">
          <span className="ak-tag">Report</span><span className="ak-tag ak-tag--navy">Event</span><span className="ak-tag ak-tag--red">New</span>
        </div>

        <h3 className="ak-ds-sub">Search and filters</h3>
        <form className="ak-search" role="search" action="#components">
          <input type="search" name="q" aria-label="Search the hub" placeholder="Search the hub" />
          <button type="submit" className="ak-btn">Search</button>
        </form>
        <ul className="ak-chips" style={{ marginTop: 16 }}>
          {['All', 'Publications', 'Articles', 'Events'].map((f, i) => <li key={f}><a href="#components" className="ak-chip" aria-current={i === 0 ? 'true' : undefined}>{f}</a></li>)}
        </ul>

        <h3 className="ak-ds-sub">Section heading and cards</h3>
        <div className="ak-heading"><h3>Latest additions</h3><a href="#components" className="ak-link ak-small">View all</a></div>
        <div className="ak-grid">
          {['Report', 'Article', 'Guide'].map((kind, i) => <article key={kind} className="ak-card">
            <div className="ak-card-thumb" />
            <div className="ak-card-body">
              <span className="ak-tag">{kind}</span>
              <h4><a href="#components">Sample {kind.toLowerCase()} title, set over two lines at most</a></h4>
              <p className="ak-small">One or two sentences that say what the reader will find inside.</p>
              <span className="ak-meta">Placeholder date{i === 0 && ' · PDF'}</span>
            </div>
          </article>)}
        </div>

        <h3 className="ak-ds-sub">List rows</h3>
        <ul className="ak-rows">
          {[1, 2, 3].map((n) => <li key={n}><span className="ak-meta">Placeholder date</span><a href="#components">Sample statement or news title {n}</a></li>)}
        </ul>

        <h3 className="ak-ds-sub">Feature strip and band</h3>
        <div className="ak-ticker"><span>Latest</span><span>Sample featured headline</span></div>
        <div className="ak-band ak-band--bright"><div className="ak-wrap">
          <h2>Sample feature band</h2>
          <p>For one message per page, such as a flagship publication.</p>
          <a href="#components" className="ak-btn ak-btn--on-dark" style={{ marginTop: 20 }}>Read more</a>
        </div></div>
      </div></section>

      {/* Full width, as on the Digital Products pages, so the rail and the panel are not squeezed by a second gutter. */}
      <section id="products" className="ak-ds-section"><div className="ak-wrap">
        <h2>Digital product components</h2>
        <p>Used only in the Digital Products category, where there are at most six entries. The examples use {demo.name}; the numbers under “Figures” are placeholders.</p>
        <h3 className="ak-ds-sub">Journey rail</h3>
        <p className="ak-meta">Sits under the title band. One numbered step per product, in the order the tools are used.</p>
      </div></section>
      <nav aria-label="Journey rail example" className="ak-rail"><ol className="ak-wrap">
        {products.map((p, i) => <li key={p.slug}><a href="#products"><span aria-hidden="true">{i + 1}</span><strong>{p.stage}</strong>{p.name}</a></li>)}
      </ol></nav>

      <div className="ak-wrap"><h3 className="ak-ds-sub">Product panel and fact grid</h3>
        <p className="ak-meta" style={{ marginBottom: 16 }}>One panel per product. The grid always answers the same four questions in the same order; “Who leads it” is the filled cell.</p></div>
      <section className="ak-product" aria-label="Product panel example"><div className="ak-wrap">
        <div className="ak-product-intro">
          <span className="ak-product-no" aria-hidden="true">01</span>
          <p className="ak-eyebrow">{DemoIcon && <DemoIcon aria-hidden="true" />} Product 1 of {products.length} · {demo.stage}</p>
          <h3 style={{ fontSize: 'clamp(30px,4vw,44px)', color: 'var(--primary)' }}>{demo.name}</h3>
          <p className="ak-lead">{demo.tagline}</p>
          <a href="#products" className="ak-btn">Explore {demo.name}</a>
        </div>
        <dl className="ak-facts">
          <div><dt>What it is</dt><dd>{demo.what}</dd></div>
          <div className="ak-facts-lead"><dt>Who leads it</dt><dd><strong>{demo.lead}</strong>{demo.leadNote}</dd></div>
          <div><dt>What it is for</dt><dd>{demo.purpose}</dd></div>
          <div><dt>How it helps</dt><dd>{demo.helps}</dd></div>
        </dl>
      </div></section>

      <section className="ak-ds-section" style={{ borderTop: 0 }}><div className="ak-wrap">
        <h3 className="ak-ds-sub" style={{ marginTop: 0 }}>Fact row</h3>
        <p className="ak-meta" style={{ marginBottom: 16 }}>The same four facts in one row, at the top of a product page.</p>
        <dl className="ak-facts ak-facts--row">
          <div><dt>What it is</dt><dd>{demo.what}</dd></div>
          <div className="ak-facts-lead"><dt>Who leads it</dt><dd><strong>{demo.lead}</strong>{demo.leadNote}</dd></div>
          <div><dt>What it is for</dt><dd>{demo.purpose}</dd></div>
          <div><dt>How it helps</dt><dd>{demo.helps}</dd></div>
        </dl>

        <h3 className="ak-ds-sub">Product cards</h3>
        <p className="ak-meta" style={{ marginBottom: 16 }}>The short form, for the hub home and “The rest of the journey”. The whole card is the link.</p>
        <div className="ak-steps">{products.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}</div>

        <h3 className="ak-ds-sub">Cells</h3>
        <p className="ak-meta">For a short set of parallel points: the challenge, who uses the product.</p>
        <ul className="ak-cells">{demo.users.map((u) => <li key={u.title}><h4>{u.title}</h4><p className="ak-small">{u.text}</p></li>)}</ul>

        <h3 className="ak-ds-sub">Numbered steps</h3>
        <ol className="ak-numbered">{demo.how.steps.map((s) => <li key={s.title}><div><strong>{s.title}</strong>{s.text && <p className="ak-small">{s.text}</p>}</div></li>)}</ol>

        <h3 className="ak-ds-sub">Figures</h3>
        <dl className="ak-figures">{[['00', 'Placeholder measure'], ['000', 'Placeholder measure two'], ['0.0 M', 'Placeholder measure three']].map(([n, label]) => <div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}</dl>
        <p className="ak-meta">Source: every set of figures names its source on this line. No source, no figure.</p>
      </div></section>

      <Section title="Open questions" intro="These need an answer from ASEAN or from you before the hub goes public.">
        <ul className="ak-ds-note" style={{ margin: 0, listStyle: 'none' }}>
          <li><strong>ASEAN emblem.</strong> The emblem is now in the header. Publishing it needs the ASEAN Secretariat’s permission, and the official file should replace the 352px PNG used here.</li>
          <li><strong>Hub name.</strong> “ASEAN Knowledge Hub” and “Nature-based solutions” are working names.</li>
          <li><strong>Emblem yellow.</strong> Yellow appears only inside the emblem, so there is no yellow token. Add one from the official emblem guidelines if ASEAN wants it used elsewhere.</li>
          <li><strong>Body size.</strong> 16px here against 14px on asean.org, for readability.</li>
        </ul>
      </Section>
    </main>

  </>;
}
