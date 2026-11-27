import config from '@payload-config';
import { getPayload } from 'payload';
import { isBot } from '@/lib/analytics';
import { record } from '@/cms/stats';

// Download link for a hub file: counts the download, then sends the browser to the file (plan 3.1).
// Works without JavaScript. ?item= is the publication the link was on, for per-item numbers.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getPayload({ config });
  const id = Number((await params).id);
  const doc = id ? await payload.findByID({ collection: 'documents', id, depth: 0, overrideAccess: false, disableErrors: true }) : null;
  if (!doc?.url) return new Response('Not found', { status: 404 });
  if (!isBot(req.headers.get('user-agent'))) {
    const item = Number(new URL(req.url).searchParams.get('item'));
    await record(payload, [{ m: 'download', k: String(id), item: Number.isInteger(item) && item > 0 ? item : undefined }]);
  }
  return Response.redirect(new URL(doc.url, req.url), 302);
}
