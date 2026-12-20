import type { Metadata } from 'next'
import { ExploreShell } from '@/components/explore/ExploreShell'

export const metadata: Metadata = {
  title: 'Explore the parts library · SILICON',
  description:
    'A 3D library of ECE components: boards, sensors, actuators, displays, radios, passives and power. Orbit, explode, read the pinout and copy the code.',
}

export default function ExplorePage() {
  return <ExploreShell />
}
