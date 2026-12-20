import type { Metadata } from 'next'
import { Compare } from '@/components/explore/Compare'
import { ExploreFrame } from '@/components/explore/ExploreShell'

export const metadata: Metadata = {
  title: 'Compare boards · SILICON',
  description:
    'Two microcontroller and single-board computer models side by side, with their specs compared row by row.',
}

export default function ComparePage() {
  return (
    <ExploreFrame active="compare">
      <Compare />
    </ExploreFrame>
  )
}
