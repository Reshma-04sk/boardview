'use client'

import { PerspectiveCamera } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import type { Group } from 'three'
import type { Part } from '@/content/registry'
import { PartModel } from '../parts/PartModel'
import { StudioLights } from './StudioLights'
import { FitToView } from './FitToView'

/**
 * A tile's live preview: the part turning slowly on its own axis, framed to
 * fill the tile. Hovering the tile speeds the turn up and tips it toward you.
 */
export function PreviewScene({ part, hot }: { part: Part; hot: boolean }) {
  const turn = useRef<Group>(null)
  const speed = useRef(0.25)

  useFrame((_, dt) => {
    const g = turn.current
    if (!g) return
    speed.current += ((hot ? 1.1 : 0.25) - speed.current) * Math.min(1, dt * 4)
    g.rotation.y += dt * speed.current
    g.rotation.x += ((hot ? 0.18 : 0) - g.rotation.x) * Math.min(1, dt * 4)
  })

  return (
    <>
      <PerspectiveCamera makeDefault fov={24} position={[0, 0, 9]} />
      <StudioLights />
      <Suspense fallback={null}>
        <FitToView margin={1.25}>
          <group ref={turn}>
            <group rotation={[0.55, 0, 0]}>
              <PartModel part={part} />
            </group>
          </group>
        </FitToView>
      </Suspense>
    </>
  )
}
