import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/about/scene', destination: '/about', permanent: true },
      { source: '/about/secretariat', destination: '/about', permanent: true },
    ];
  },
};

export default nextConfig;
