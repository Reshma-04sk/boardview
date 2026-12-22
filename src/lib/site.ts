/**
 * The site's public origin, for metadata, the sitemap and robots.txt.
 * Order: an explicit SITE_URL (any host), then the production domain Vercel
 * injects at build time, then localhost for development.
 */
export const siteUrl = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')
).replace(/\/$/, '')
