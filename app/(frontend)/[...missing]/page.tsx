import { notFound } from 'next/navigation';

// Unknown URLs land here so they get the site's own 404 (../not-found.tsx). The app has two root layouts (site and CMS),
// so Next cannot pick one for an unmatched URL by itself. Every real route is more specific and wins over this one.
export default function Missing() {
  notFound();
}
