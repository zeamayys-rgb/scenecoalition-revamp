import { revalidatePath } from 'next/cache';

// Item pages are cached (revalidate = 300); this drops every cached item page and the sitemap at once.
// ponytail: refreshes all item pages, not just the changed one; fine at hub scale, narrow it if pages number in the thousands.
export function refreshHubPages() {
  try {
    revalidatePath('/(frontend)/knowledge-hub/[category]/[slug]', 'page'); // the route group is part of the pattern
    revalidatePath('/sitemap.xml');
    revalidatePath('/'); // homepage shows the latest items
  } catch { /* outside a Next.js request (seed and import scripts): nothing is cached there */ }
}
