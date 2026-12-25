import type { Metadata } from 'next'
import { ExploreShell } from '@/components/explore/ExploreShell'
import { pageMetadata } from '@/lib/metadata'

export const metadata: Metadata = pageMetadata(
  '/explore',
  'Explore the parts library · SILICON',
  'A 3D library of ECE components: boards, sensors, actuators, displays, radios, passives and power. Orbit, explode, read the pinout and copy the code.',
)

export default function ExplorePage() {
  return <ExploreShell />
}
