import type { Metadata } from 'next';
import { meta, page } from '@/lib/nbs-criteria';
import { Shell } from '../../components';

export const metadata: Metadata = { title: `${meta.shortName} | SCeNe Coalition`, description: page.what.lead };

export default function NbsCriteria() {
  return <Shell><main>
    <section id="what" className="section bg-forest text-on-dark">
      <h1 className="m-0 font-display text-h1 font-semibold leading-none tracking-tight text-surface">{page.what.heading}</h1>
      <p className="max-w-3xl text-lead">{page.what.lead}</p>
    </section>
  </main></Shell>;
}
