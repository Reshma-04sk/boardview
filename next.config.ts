import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // Tailwind's CSS is small; inlining it removes a render-blocking request for first-time visitors.
  experimental: { inlineCss: true },
  // GLB names carry no content hash, so cache for a day and refresh in the background:
  // a rebuilt model then reaches returning visitors.
  async headers() {
    return [
      {
        source: '/models/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
    ]
  },
}

export default nextConfig
