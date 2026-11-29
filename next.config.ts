import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
    // Our root layout sits under [locale], so a layout-based not-found page
    // can't render. app/global-not-found.tsx serves every 404 instead.
    globalNotFound: true,
    // The SOS form takes up to 5 pictures of 4 MB (lib/reports.ts): the
    // Server Action limit sits just above that, instead of the default 1 MB.
    serverActions: {bodySizeLimit: '21mb'},
  },
};

export default nextConfig;
