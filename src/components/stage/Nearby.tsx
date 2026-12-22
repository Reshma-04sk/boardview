import { useFrame } from '@react-three/fiber'
import { Suspense, useState } from 'react'
import { scrollState } from '@/lib/scroll'
import { Precompile } from './Precompile'

/**
 * Mounts a station the first time the story comes within `ahead` beats of it,
 * then keeps it mounted so scrolling back is instant. Until then its models
 * are neither parsed nor uploaded, and its shaders are not compiled: the boot
 * only pays for the hero. Each station suspends on its own, and its shaders
 * compile in the background before it is first drawn (see Precompile).
 */
export function Nearby({
  beat,
  ahead = 0.85,
  children,
}: {
  beat: number
  ahead?: number
  children: React.ReactNode
}) {
  const [near, setNear] = useState(false)
  useFrame(() => {
    if (!near && scrollState.beat >= beat - ahead && scrollState.beat <= beat + 1.5) setNear(true)
  })
  return near ? (
    <Suspense fallback={null}>
      <Precompile>{children}</Precompile>
    </Suspense>
  ) : null
}
