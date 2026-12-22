import Link from 'next/link';
import { AppWindow, CalendarDays, FileText, Images, Map, Newspaper, Smartphone, Sprout } from 'lucide-react';
import { BASE, formatDate, formatWhen, hrefOf, type Item, type Product, productHref } from './content';

// Server components shared by the hub's pages.

export const categoryIcon: Record<string, typeof FileText> = { publications: FileText, articles: Newspaper, events: CalendarDays, gallery: Images, 'digital-products': AppWindow };
export const productIcon: Record<string, typeof FileText> = { 'nbs-tool': Map, 'diversity-for-restoration': Sprout, 'my-farm-trees': Smartphone };
// [file in /images/products, width, height]. The DfR and My Farm Trees logos belong to their owners: do not redraw or recolour them.
// Keyed by Product.lead. A lead with no entry shows its name only. ponytail: Bioversity has no logo file in the repo yet, add it here when it arrives.
export const leadLogo: Record<string, string> = { 'World Resources Institute (WRI) Indonesia': '/images/coalition/WRI Indonesia.png' };
export const productLogo: Record<string, [string, number, number]> = { 'nbs-tool': ['nbs-tool.svg', 274, 76], 'diversity-for-restoration': ['diversity-for-restoration.png', 1000, 254], 'my-farm-trees': ['my-farm-trees.svg', 237, 68] };

export function Crumbs({ trail }: { trail: [string, string?][] }) {
  return <nav aria-label="Breadcrumb"><ol className="ak-crumbs">
    <li><Link href={BASE}>Knowledge Hub</Link></li>
    {trail.map(([label, href]) => <li key={label}>{href ? <Link href={href}>{label}</Link> : <span aria-current="page">{label}</span>}</li>)}
  </ol></nav>;
}

// Stands in for a cover image: there are no licensed photos yet, so each category gets its own drawn tile.
export function Thumb({ item }: { item: Item }) {
  const Icon = categoryIcon[item.category];
  return <div className="ak-card-thumb" data-cat={item.category} aria-hidden="true"><Icon /></div>;
}

export function ItemCard({ item, as: Title = 'h3' }: { item: Item; as?: 'h2' | 'h3' }) {
  return <article className="ak-card">
    <Thumb item={item} />
    <div className="ak-card-body">
      <span className="ak-tag">{item.type}</span>
      <Title><Link href={hrefOf(item)}>{item.title}</Link></Title>
      <p className="ak-small">{item.summary}</p>
      <span className="ak-meta">{formatDate(item.date)} · {item.org}</span>
    </div>
  </article>;
}

export function EventRow({ item, as: Title = 'h3' }: { item: Item; as?: 'h2' | 'h3' }) {
  const [d, month] = formatDate(item.date).split(' ');
  return <li className="ak-event">
    <time dateTime={item.date} className="ak-date"><strong>{d}</strong>{month.slice(0, 3)} {item.date.slice(0, 4)}</time>
    <div>
      <span className="ak-tag ak-tag--navy">{item.type}</span>
      <Title><Link href={hrefOf(item)}>{item.title}</Link></Title>
      <p className="ak-meta">{formatWhen(item)} · {item.place}</p>
    </div>
  </li>;
}

// A product as a search result or a "next in the journey" link.
export function ProductCard({ product: p, index }: { product: Product; index: number }) {
  const Icon = productIcon[p.slug] ?? AppWindow;
  return <article className="ak-step">
    <span className="ak-step-no" aria-hidden="true">{index + 1}</span>
    <Icon aria-hidden="true" />
    <p className="ak-eyebrow">{p.stage}</p>
    <h3><Link href={productHref(p)}>{p.name}</Link></h3>
    <p className="ak-small">{p.tagline}</p>
    <p className="ak-meta">Led by {p.lead}</p>
  </article>;
}

export function SearchForm({ action, q, label }: { action: string; q?: string; label: string }) {
  return <form className="ak-search" role="search" action={action}>
    <input type="search" name="q" defaultValue={q} aria-label={label} placeholder={label} />
    <button type="submit" className="ak-btn ak-btn--on-dark">Search</button>
  </form>;
}
