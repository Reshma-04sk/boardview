import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { Group } from 'three'
import { scrollState } from '@/lib/scroll'
import { setUi } from '@/lib/store'
import { damp, progressIn } from '@/lib/timeline'
import { partLabel } from '../parts'
import { STATIONS } from '../path'
import { useBoard } from '../useBoard'

/** Where the board floats in the hero frame: upper centre, above the headline and left of the copy. */
const HERO_OFFSET: [number, number, number] = [-1.2, 1.75, 0]
/** Portrait screens stack the layout: board centred in the top third, copy below. */
const HERO_OFFSET_PORTRAIT: [number, number, number] = [-0.5, 2.5, 0]
/** Resting tilt: top face toward the camera, turned a little, like a product shot. */
const HERO_TILT: [number, number, number] = [0.62, -0.55, 0.16]

/**
 * Chapter 01 subject: the real Raspberry Pi Zero (GLB), floating in the void.
 * It rises out of the dark when the system boots, breathes slowly, tilts a few
 * degrees toward the pointer, and turns away as the visitor scrolls on.
 * Hovering a part names it in the cursor reticle.
 */
export function HeroStation({ onReady }: { onReady?: () => void }) {
  const board = useBoard('pi-zero')
  const group = useRef<Group>(null)
  const live = useRef({ rx: HERO_TILT[0], ry: HERO_TILT[1], leave: 0 })

  useEffect(() => {
    onReady?.()
  }, [onReady])

  useFrame(({ clock, size }, rawDt) => {
    const g = group.current
    if (!g) return
    const dt = Math.min(rawDt, 1 / 20)
    const t = clock.elapsedTime
    const l = live.current
    const intro = scrollState.intro
    const leave = progressIn(scrollState.beat, 0, 1)
    l.leave = damp(l.leave, leave, 3.5, dt)

    // Pointer tilt (a few degrees) and the scroll-away turn, both damped.
    l.rx = damp(l.rx, HERO_TILT[0] + scrollState.pointer.y * 0.08 - l.leave * 0.5, 3, dt)
    l.ry = damp(l.ry, HERO_TILT[1] + scrollState.pointer.x * 0.12 + l.leave * 1.6, 3, dt)

    g.rotation.set(l.rx - (1 - intro) * 0.9, l.ry, HERO_TILT[2])
    const offset = size.width < size.height ? HERO_OFFSET_PORTRAIT : HERO_OFFSET
    g.position.set(
      STATIONS.hero[0] + offset[0] - l.leave * 3.4,
      STATIONS.hero[1] + offset[1] + Math.sin(t * 0.7) * 0.12 - (1 - intro) * 5 - l.leave * 2.2,
      STATIONS.hero[2] + offset[2],
    )
  })

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setUi({ hoverPart: partLabel(e.object) })
  }

  return (
    <group ref={group}>
      <group
        scale={board.scale}
        position={board.offset}
        onPointerOver={onOver}
        onPointerMove={onOver}
        onPointerOut={() => setUi({ hoverPart: null })}
      >
        <primitive object={board.scene} />
      </group>
    </group>
  )
}
