import type { NextConfig } from 'next';

// `npm run build:cpanel` sets STATIC_EXPORT=1 to produce plain HTML/CSS/JS files in `out/` for cPanel
// (Firebase runs in the browser, so no Node server is needed). Normal builds (Vercel) are unchanged.
const staticExport = process.env.STATIC_EXPORT === '1';

const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: 'https', hostname: '**.supabase.co' }], ...(staticExport ? { unoptimized: true } : {}) },
  ...(staticExport ? { output: 'export' as const, trailingSlash: true, distDir: '.next-cpanel' } : {}),
};
export default nextConfig;
