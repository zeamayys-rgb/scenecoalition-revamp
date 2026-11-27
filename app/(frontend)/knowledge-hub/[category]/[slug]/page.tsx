import config from '@payload-config';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getPayload } from 'payload';
import type { Type } from '@/payload-types';
import { hrefOf, taxonomies } from '@/lib/hub';
import { ApprovalSlot, Shell } from '../../../components';

type Props = { params: Promise<{ category: string; slug: string }> };

const find = async (slug: string) =>
  (await (await getPayload({ config })).find({ collection: 'items', where: { slug: { equals: slug } }, depth: 1, limit: 1, overrideAccess: false })).docs[0];

// ponytail: placeholder so directory links resolve; Phase 3 replaces this with a template per category.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await find((await params).slug);
  return item ? { title: `${item.title} | SCeNe Coalition`, description: item.summary, robots: { index: false, follow: false } } : {};
}

export default async function ItemPage({ params }: Props) {
  const { category, slug } = await params;
  const [item, tx] = await Promise.all([find(slug), taxonomies()]);
  if (!item) notFound();
  const href = hrefOf(item, tx);
  if (href !== `/knowledge-hub/${category}/${slug}`) redirect(href);
  const c = tx.categoryOf((item.type as Type).id);
  return <Shell><main className="px-[var(--pad-x)] py-12">
    <Link href={`/knowledge-hub/${c?.slug}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">{c?.name}</Link>
    <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-primary">{(item.type as Type).name}</p>
    <h1 className="m-0 mb-4 max-w-[20ch] font-display text-h1 font-semibold leading-[.92] tracking-tight">{item.title}</h1>
    <p className="mb-8 max-w-[60ch] text-lead text-muted-foreground">{item.summary}</p>
    <ApprovalSlot className="max-w-[42em]" title="Detail page comes in Phase 3" detail="The directory links here so it can be reviewed. The full page for each category (downloads, gallery, video, agenda and RSVP, related items, share) is built in Phases 3 and 4." />
  </main></Shell>;
}
