import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/hub';

// The CMS and its API stay out of search engines; uploaded images and documents stay findable.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: ['/', '/api/media/file/', '/api/documents/file/'], disallow: ['/admin', '/api/', '/knowledge-hub/files/', '/design-system'] },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
