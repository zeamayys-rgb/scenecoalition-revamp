import Link from 'next/link';
import type { Payload } from 'payload';

// Admin sidebar shortcuts: each public category opens the hub item list filtered to it (brief 5.1).
// Reads the categories collection, so renaming or reordering a category updates the sidebar.
export default async function CategoryNavLinks({ payload }: { payload: Payload }) {
  const { docs } = await payload.find({ collection: 'categories', sort: 'sort', depth: 0, pagination: false });
  if (!docs.length) return null;
  return (
    <nav aria-label="Knowledge Hub categories" style={{ display: 'grid', gap: 4, marginBottom: 24 }}>
      <span style={{ color: 'var(--theme-elevation-500)', fontSize: 12 }}>Knowledge Hub by category</span>
      {docs.map((c) => (
        <Link key={c.id} href={`/admin/collections/items?where[type.category][equals]=${c.id}`} style={{ textDecoration: 'none' }}>
          {c.name}
        </Link>
      ))}
    </nav>
  );
}
