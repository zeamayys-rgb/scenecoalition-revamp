import config from '@payload-config';
import type { MetadataRoute } from 'next';
import { getPayload } from 'payload';
import { hrefOf, SITE, taxonomies } from '@/lib/hub';
import { products } from '@/lib/products';
import { offers } from './components';
import { projects } from './what-we-offer/portfolio/projects';

// Whole-site sitemap (plan 1.4 #8). Published hub items only; samples and drafts stay out.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config });
  const tx = await taxonomies();
  const { docs } = await payload.find({
    collection: 'items', depth: 0, pagination: false, overrideAccess: false,
    where: { isSample: { not_equals: true } }, select: { slug: true, type: true, updatedAt: true },
  });
  const pages = ['/', '/about', '/contact', '/what-we-offer', ...offers.map((o) => `/what-we-offer/${o.slug}`), ...projects.map((p) => `/what-we-offer/portfolio/${p.slug}`), ...products.flatMap((p) => (p.links && p.href ? [p.href] : [])), '/knowledge-hub', ...tx.categories.map((c) => `/knowledge-hub/${c.slug}`)];
  return [
    ...pages.map((p) => ({ url: SITE + p })),
    ...docs.map((d) => ({ url: SITE + hrefOf(d as never, tx), lastModified: d.updatedAt })),
  ];
}
