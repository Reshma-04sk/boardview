import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { scrollState } from '@/lib/scroll'

/**
 * A station group that only draws while the story is near its chapter.
 * Hidden stations cost no draw calls; their models stay loaded so coming back is instant.
 */
export function Station({
  beat,
  position,
  children,
  reach = 0.8,
}: {
  beat: number
  position: [number, number, number]
  children: React.ReactNode
  reach?: number
}) {
  const g = useRef<Group>(null)
  useFrame(() => {
    if (g.current) g.current.visible = Math.abs(scrollState.beat - beat - 0.5) < reach
  })
  return (
    <group ref={g} position={position} visible={false}>
      {children}
    </group>
  )
}
