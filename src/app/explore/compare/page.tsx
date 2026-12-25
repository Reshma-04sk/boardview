import type { Metadata } from 'next'
import { Compare } from '@/components/explore/Compare'
import { ExploreFrame } from '@/components/explore/ExploreShell'
import { pageMetadata } from '@/lib/metadata'

export const metadata: Metadata = pageMetadata(
  '/explore/compare',
  'Compare boards · SILICON',
  'Two microcontroller and single-board computer models side by side, with their specs compared row by row.',
)

export default function ComparePage() {
  return (
    <ExploreFrame active="compare">
      <Compare />
    </ExploreFrame>
  )
}
