import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // Tailwind's CSS is small; inlining it removes a render-blocking request for first-time visitors.
  experimental: { inlineCss: true },
  // GLBs are immutable once built by scripts/models.mjs; let browsers cache them hard.
  async headers() {
    return [
      {
        source: '/models/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
}

export default nextConfig
