import { ics } from '@/lib/events';
import { hrefOf, itemBySlug, SITE, taxonomies } from '@/lib/hub';

// "Add to calendar" file for one event: /knowledge-hub/events/[slug]/calendar.ics
export async function GET(_: Request, { params }: { params: Promise<{ category: string; slug: string }> }) {
  const { slug } = await params;
  const item = await itemBySlug(slug);
  if (!item || item.template !== 'event' || !item.startsAt) return new Response('Not found', { status: 404 });
  return new Response(ics(item, SITE + hrefOf(item, await taxonomies())), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="${item.slug}.ics"` },
  });
}
