import { useFrame } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import { Color, Mesh, MeshPhysicalMaterial } from 'three'
import type { Group, PointLight } from 'three'
import { getPart } from '@/content/registry'
import { ledLit } from '@/content/signals'
import { scrollState } from '@/lib/scroll'
import { click } from '@/lib/sound'
import type { Vec3 } from '@/lib/timeline'
import { PartModel } from '../../parts/PartModel'
import { STATIONS } from '../path'
import { Station } from './common'

const LEDS = 8
/** Alternating amber and green: the two LED colours closest to the palette's copper and mask. */
const LED_COLOURS = ['#ff9a3c', '#3fe08a']

/** Everything from the story, on one bench. */
const LAYOUT: { id: string; at: Vec3; rot?: Vec3 }[] = [
  { id: 'breadboard', at: [0, 0, 0] },
  { id: 'arduino-uno', at: [12.5, 0.25, -0.5] },
  { id: 'pi-zero', at: [12.5, 0.2, 5.5] },
  { id: 'esp32', at: [-13, 0.25, 4.5] },
  { id: 'battery-9v', at: [-12.5, 1.3, -1.5], rot: [-Math.PI / 2, 0, 0.3] },
  { id: 'regulator-7805', at: [-6.8, 1.15, -1.2] },
  { id: 'hc-sr04', at: [4.8, 1.8, -1.4] },
  { id: 'servo-sg90', at: [6, 0.9, -6.5], rot: [0, -0.4, 0] },
  { id: 'relay-module', at: [-4, 0.2, -6.5], rot: [-Math.PI / 2, 0, 0.1] },
]

/**
 * Chapter 10 signature: the whole build, dark, then powered. As the outro
 * scrolls in, the LEDs on the breadboard light one by one with a relay-style
 * click, a warm light comes up over the bench, the floor's current pulses
 * restart from here, and the camera pulls back to take it all in.
 */
export function PowerOnStation() {
  const leds = useRef<(Group | null)[]>([])
  const mats = useRef<(MeshPhysicalMaterial[] | null)[]>([])
  const lit = useRef(0)
  const lamp = useRef<PointLight>(null)

  useFrame(() => {
    const o = scrollState.outro
    let on = 0
    leds.current.forEach((g, i) => {
      if (!g) return
      if (!mats.current[i]) {
        // Own materials per LED so each lights on its own, in its own colour.
        const list: MeshPhysicalMaterial[] = []
        const colour = new Color(LED_COLOURS[i % 2])
        g.traverse((m) => {
          if (m instanceof Mesh && m.material instanceof MeshPhysicalMaterial) {
            m.material = m.material.clone()
            m.material.color.copy(colour)
            m.material.emissive.copy(colour)
            list.push(m.material)
          }
        })
        mats.current[i] = list
      }
      const k = ledLit(o, i, LEDS)
      if (k >= 1) on++
      for (const m of mats.current[i]!) m.emissiveIntensity = 0.02 + k * 2.6
    })
    if (on > lit.current) click(0.35)
    lit.current = on
    if (lamp.current) lamp.current.intensity = 40 * Math.min(1, o * 2.5)
  })

  return (
    <Station beat={9} position={STATIONS.power} reach={1.3}>
      {LAYOUT.map((p) => (
        <group key={p.id} position={p.at} rotation={p.rot ?? [0, 0, 0]}>
          <Suspense fallback={null}>
            <PartModel part={getPart(p.id)!} />
          </Suspense>
        </group>
      ))}
      {Array.from({ length: LEDS }, (_, i) => (
        <group
          key={i}
          ref={(el) => {
            leds.current[i] = el
          }}
          position={[-2.2 + i * 0.762, 1.45, 1.2]}
        >
          <Suspense fallback={null}>
            <PartModel part={getPart('led')!} />
          </Suspense>
        </group>
      ))}
      <pointLight
        ref={lamp}
        position={[0, 7, 3]}
        intensity={0}
        distance={30}
        decay={1.6}
        color="#ffb27a"
      />
    </Station>
  )
}
