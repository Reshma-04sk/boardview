import type { MetadataRoute } from 'next'
import { parts } from '@/content/registry'
import { siteUrl } from '@/lib/site'

/** The story, the library, compare, and one page per part. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, priority: 1 },
    { url: `${siteUrl}/explore`, priority: 0.8 },
    { url: `${siteUrl}/explore/compare`, priority: 0.4 },
    ...parts.map((p) => ({ url: `${siteUrl}/explore/${p.id}`, priority: 0.6 })),
  ]
}
