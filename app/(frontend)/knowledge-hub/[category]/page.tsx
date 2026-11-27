import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { directory, listingMeta, type Params, taxonomies } from '@/lib/hub';
import { Shell } from '../../components';
import Directory from '../Directory';

type Props = { params: Promise<{ category: string }>; searchParams: Promise<Params> };
const find = async (slug: string) => (await taxonomies()).categories.find((c) => c.slug === slug);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const c = await find((await params).category);
  return c ? { title: `${c.name} | Knowledge Hub | SCeNe Coalition`, description: c.description ?? undefined, ...listingMeta(`/knowledge-hub/${c.slug}`, await searchParams) } : {};
}

// A category is the same directory with its types fixed; the layout follows the category (brief 4.2).
export default async function CategoryPage({ params, searchParams }: Props) {
  const { category: slug } = await params;
  const category = await find(slug);
  if (!category) notFound();
  const sp = await searchParams;
  const d = await directory(sp, category);
  return <Shell><main>
    <Directory d={d} path={`/knowledge-hub/${slug}`} params={sp} title={category.name} intro={category.description ?? ''} crumb />
  </main></Shell>;
}
