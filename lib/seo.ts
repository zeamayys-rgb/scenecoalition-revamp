import type { Item, Media, Type } from '@/payload-types';

// Structured data for search engines (schema.org), plan Phase 8: articles, events and the breadcrumb trail.
// Only facts the editor entered go in; nothing is inferred.

const ORG = { '@type': 'Organization', name: 'SCeNe Coalition', url: 'https://scenecoalition.org', logo: 'https://scenecoalition.org/images/scene-logo.png' };
const obj = <T,>(v: unknown) => (typeof v === 'object' && v ? (v as T) : undefined);
const abs = (site: string, path?: string | null) => (path ? new URL(path, site).toString() : undefined);

export function itemJsonLd(item: Item, url: string, site: string, crumbs: { name: string; url: string }[]) {
  const image = obj<Media>(item.seo?.image) ?? obj<Media>(item.cover);
  const img = abs(site, image?.sizes?.wide?.url ?? image?.url);
  const people = (item.authors ?? []).map((a) => ({ '@type': 'Person', name: a.name }));
  const graph: Record<string, unknown>[] = [{
    '@type': 'BreadcrumbList',
    itemListElement: [...crumbs, { name: item.title, url }].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
  }];

  if (item.template === 'article') {
    graph.push({
      '@type': obj<Type>(item.type)?.slug === 'press-release' ? 'NewsArticle' : 'Article',
      headline: item.title.slice(0, 110),
      description: item.seo?.description || item.summary,
      datePublished: item.publishedAt,
      dateModified: item.updatedAt,
      image: img ? [img] : undefined,
      author: people.length ? people : ORG,
      publisher: ORG,
      mainEntityOfPage: url,
    });
  }

  if (item.template === 'event' && item.startsAt) {
    const online = item.onlineUrl || item.venue?.trim().toLowerCase() === 'online';
    const place = item.venue && item.venue.trim().toLowerCase() !== 'online' ? { '@type': 'Place', name: item.venue, address: item.venue } : undefined;
    const virtual = online ? { '@type': 'VirtualLocation', url: item.onlineUrl || url } : undefined;
    graph.push({
      '@type': 'Event',
      name: item.title,
      description: item.seo?.description || item.summary,
      startDate: item.startsAt,
      endDate: item.endsAt ?? undefined,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: `https://schema.org/${place && virtual ? 'Mixed' : virtual ? 'Online' : 'Offline'}EventAttendanceMode`,
      location: place && virtual ? [place, virtual] : place ?? virtual,
      image: img ? [img] : undefined,
      organizer: ORG,
      url,
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

// Safe inside <script>: a "</script>" in a title cannot end the tag early.
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
