'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BASE, categories } from './content';

// The only client code in the module: it marks the section you are in.
export default function Nav() {
  const path = usePathname();
  return <nav aria-label="Knowledge Hub"><ul className="ak-nav">
    {categories.map((c) => {
      const href = `${BASE}/${c.slug}`;
      return <li key={c.slug}><Link href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{c.name}</Link></li>;
    })}
  </ul></nav>;
}
