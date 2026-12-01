import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Retired addresses keep working (ARCHITECTURE.md, invariant 5).
  async redirects() {
    return [
      // Digitalno nasilje is no longer a page: its definition, examples and
      // questions open the kids' door.
      {
        source: '/:locale(me|en)/digitalno-nasilje',
        destination: '/:locale/djeca#nasilje',
        permanent: true,
      },
    ];
  },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
    // Our root layout sits under [locale], so a layout-based not-found page
    // can't render. app/global-not-found.tsx serves every 404 instead.
    globalNotFound: true,
    // The SOS form takes pictures up to 25 MB in all (lib/reports.ts): the
    // Server Action limit sits just above that, instead of the default 1 MB.
    serverActions: { bodySizeLimit: '27mb' },
  },
};

export default nextConfig;
