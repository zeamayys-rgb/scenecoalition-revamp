import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero, Shell } from './components';

export const metadata: Metadata = { title: 'Page not found | SCeNe Coalition' };

// The site's 404. Shown by every notFound() on the site, and for unknown URLs through [...missing]/page.tsx.
export default function NotFound() {
  return <Shell><main>
    <PageHero
      title="We can’t find that page."
      intro="It may have moved, or it may not be published yet. Check the address, or start again from one of these pages."
      action={<div className="flex flex-wrap gap-3"><Link className="button button-spring whitespace-nowrap" href="/">Go to the homepage</Link><Link className="button button-light whitespace-nowrap" href="/what-we-offer">See what we offer</Link><Link className="button button-light whitespace-nowrap" href="/knowledge-hub">Browse the Knowledge hub</Link></div>}
    />
  </main></Shell>;
}
