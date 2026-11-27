import config from '@payload-config';
import { getPayload } from 'payload';
import { hrefOf, taxonomies } from '@/lib/hub';

// Old site URLs (scenecoalition.org/knowledge-hub/post/{id}) move permanently to the item's new page (PLAN.md 7.4).
// Only published items redirect; until an imported post is published the old URL is a 404 here.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const payload = await getPayload({ config });
  const item = Number.isInteger(id) && id >= 0
    ? (await payload.find({ collection: 'items', where: { legacyId: { equals: id } }, depth: 0, limit: 1, overrideAccess: false })).docs[0]
    : undefined;
  if (!item) return new Response('Not found', { status: 404 });
  return Response.redirect(new URL(hrefOf(item, await taxonomies()), req.url), 301);
}
