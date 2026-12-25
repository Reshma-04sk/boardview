import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ExploreShell } from '@/components/explore/ExploreShell'
import { getPart, parts } from '@/content/registry'
import { clip, pageMetadata } from '@/lib/metadata'

/** Every part gets a real, pre-rendered URL: /explore/dht22 and so on. */
export function generateStaticParams() {
  return parts.map((p) => ({ id: p.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const part = getPart(id)
  if (!part) return {}
  return pageMetadata(
    `/explore/${id}`,
    `${part.name} · SILICON parts library`,
    clip(`${part.tagline} ${part.howItWorks}`),
  )
}

export default async function PartPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!getPart(id)) notFound()
  // The library reads the part id from the URL and opens it in the inspect view.
  return <ExploreShell />
}
