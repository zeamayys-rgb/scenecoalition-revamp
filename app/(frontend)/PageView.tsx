'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { track } from '@/lib/track';

// Counts page views site-wide, where visitors came from, and clicks on links to other sites.
// No cookies or IDs (PLAN.md section 5), so it runs without a consent banner.
export default function PageView() {
  const path = usePathname();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (last.current === path) return; // effects can run twice for one view (React development mode)
    const events: Parameters<typeof track> = [{ m: 'pageview', k: path }];
    if (last.current === null) {
      let from = 'direct';
      try { const r = new URL(document.referrer); if (r.host !== location.host) from = r.hostname.replace(/^www\./, ''); } catch { /* no referrer */ }
      if (document.referrer === '' || from !== 'direct') events.push({ m: 'landing', k: from });
    }
    last.current = path;
    track(...events);
  }, [path]);

  useEffect(() => {
    // Bubble phase, after React: a link whose click the page handles itself (e.g. the video player) is not a visit elsewhere.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (a && /^https?:$/.test(a.protocol) && a.host !== location.host) track({ m: 'outbound', k: a.href });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
