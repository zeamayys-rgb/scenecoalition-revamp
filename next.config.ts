import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';
import path from 'path';
import { fileURLToPath } from 'url';

const dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  images: {
    // Setting localPatterns allow-lists local images, so the site's own /images must be listed next to Payload uploads.
    localPatterns: [{ pathname: '/images/**' }, { pathname: '/api/media/file/**' }],
    // Uploaded images once the site runs on Vercel (served from Blob's CDN, see payload.config.ts).
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
  },
  // From Payload's template: lets webpack resolve Payload's `.js` imports to `.ts` sources. Turbopack ignores it.
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    };
    return webpackConfig;
  },
  // Pins the project root; without it Next picks up the stray ~/package-lock.json.
  turbopack: { root: path.resolve(dirname) },
  async redirects() {
    return [
      { source: '/about/scene', destination: '/about', permanent: true },
      { source: '/about/secretariat', destination: '/about', permanent: true },
      // Product mockups are static HTML in public/products/<name>/; Next does not serve a folder's index.html on its own.
      { source: '/products/nbs-tool', destination: '/products/nbs-tool/index.html', permanent: false },
    ];
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
