import type { Metadata } from 'next'

const MAX_DESCRIPTION = 160

/** Shorten to a search-snippet length without cutting a word in half. */
export function clip(text: string, max = MAX_DESCRIPTION): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.]+$/, '')}…`
}

/**
 * Title, description, canonical URL and share card for one page. Next replaces a
 * parent's `openGraph` whole instead of merging it, so the image is named here too.
 */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const images = ['/opengraph-image']
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, type: 'website', url: path, siteName: 'SILICON', images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
