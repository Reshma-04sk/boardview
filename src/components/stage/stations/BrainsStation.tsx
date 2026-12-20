import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import { Color, MeshStandardMaterial } from 'three'
import type { Group } from 'three'
import { activeBrain, BRAINS } from '@/content/brains'
import { getPart } from '@/content/registry'
import { scrollState } from '@/lib/scroll'
import { damp } from '@/lib/timeline'
import { PartModel } from '../../parts/PartModel'
import { STATIONS } from '../path'
import { Station } from './common'

const RADIUS = 9

/**
 * Chapter 02: the four brains on a turntable. The table indexes round as the
 * visitor scrolls (beats 1 → 2), one board per quarter, and the board facing
 * the camera lifts out under the rim light while the others dim back.
 */
export function BrainsStation() {
  const table = useRef<Group>(null)
  const boards = useRef<(Group | null)[]>([])
  const spin = useRef(0)
  const platter = useMemo(
    () => new MeshStandardMaterial({ color: new Color('#0d1210'), roughness: 0.4, metalness: 0.6 }),
    [],
  )

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const active = activeBrain(scrollState.beat)
    // Board i sits at angle i·90°; bring the active one to the front (+Z).
    const target = -active * (Math.PI / 2)
    spin.current = damp(spin.current, target, 3.2, dt)
    if (table.current) table.current.rotation.y = spin.current
    boards.current.forEach((b, i) => {
      if (!b) return
      const on = i === active ? 1 : 0
      b.position.y = damp(b.position.y, 0.6 + on * 1.4, 4, dt)
      b.rotation.y += dt * (on ? 0.35 : 0.08)
    })
  })

  return (
    <Station beat={1} position={STATIONS.brains}>
      {/* Platter: a dark machined disc with a copper index ring. */}
      <mesh position={[0, -1.2, 0]} material={platter}>
        <cylinderGeometry args={[RADIUS + 3.5, RADIUS + 3.8, 0.5, 96]} />
      </mesh>
      <mesh position={[0, -0.93, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[RADIUS + 3.1, RADIUS + 3.25, 128]} />
        <meshBasicMaterial color="#e0874b" toneMapped={false} />
      </mesh>
      <group ref={table}>
        {BRAINS.map((b, i) => {
          const part = getPart(b.id)!
          const a = i * (Math.PI / 2)
          return (
            <group
              key={b.id}
              position={[Math.sin(a) * RADIUS, 0, Math.cos(a) * RADIUS]}
              rotation-y={a}
            >
              <group
                ref={(el) => {
                  boards.current[i] = el
                }}
              >
                <Suspense fallback={null}>
                  <group rotation-x={0.35}>
                    <PartModel part={part} />
                  </group>
                </Suspense>
              </group>
            </group>
          )
        })}
      </group>
    </Station>
  )
}
