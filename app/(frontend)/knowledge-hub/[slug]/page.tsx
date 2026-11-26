import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApprovalSlot, PageHero, Shell } from '../../components';
import { resources, slugOf } from '../resources';

const find = (slug: string) => resources.find((r) => slugOf(r) === slug);

export function generateStaticParams() {
  return resources.map((r) => ({ slug: slugOf(r) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = find((await params).slug);
  // ponytail: noindex while every piece is unwritten; drop `robots` once a page has real content.
  return r ? { title: `${r.title} | SCeNe Coalition`, description: r.summary, robots: { index: false, follow: false } } : {};
}

export default async function KnowledgeArticle({ params }: { params: Promise<{ slug: string }> }) {
  const r = find((await params).slug);
  if (!r) notFound();
  return <Shell><main>
    <PageHero title={r.title} intro={r.summary} audience={r.audience.replace(/^For /, '')} image={r.image} />
    <section className="section">
      {/* Article body: written content goes inside this container. Typeset styles its headings, lists,
          tables, quotes and code with no classes; add `not-typeset` to anything that keeps its own styles. */}
      <div className="typeset typeset-article max-w-[42em]">
        <ApprovalSlot className="not-typeset" title="Article not written yet" detail={`This page is the template for “${r.title}”. The piece itself isn't written yet; once it is, its text goes here and is styled automatically. Confirm the author and publication date before linking it from the Knowledge Hub.`} />
      </div>
      <Link className="text-link" href="/knowledge-hub">Back to the Knowledge Hub</Link>
    </section>
  </main></Shell>;
}
