import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import { AdditiveBlending, DoubleSide, MeshBasicMaterial } from 'three'
import type { Group, Mesh } from 'three'
import { getPart } from '@/content/registry'
import { wallDistanceCm } from '@/content/signals'
import { scrollState } from '@/lib/scroll'
import { clamp01, damp, progressIn } from '@/lib/timeline'
import { PartModel } from '../../parts/PartModel'
import { STATIONS } from '../path'
import { Station } from './common'

/** Where each sensor docks on the breadboard, and when it arrives (beat). */
const DOCK = [
  { id: 'dht22', at: [-6, 2.2, 0] as const, rot: [0, 0, 0] as const, arrive: 3.05 },
  { id: 'ldr', at: [-2.6, 1.2, 0.6] as const, rot: [0, 0, 0] as const, arrive: 3.12 },
  { id: 'pir', at: [1.2, 1.9, 0] as const, rot: [0, 0, 0] as const, arrive: 3.19 },
  { id: 'hc-sr04', at: [6.2, 1.8, 0] as const, rot: [0, Math.PI / 2, 0] as const, arrive: 3.26 },
]

const SONAR_X = 8.4 // face of the HC-SR04's transducers, along +X
const PULSES = 4
/** Half-angle of the 15° beam: rings widen with distance. */
const SPREAD = Math.tan((7.5 * Math.PI) / 180)

/**
 * Chapter 04 signature: the senses dock onto the breadboard one by one, then the
 * HC-SR04 starts pinging. Rings of ultrasound travel out to a wall the visitor
 * moves by scrolling, and fainter echoes come back. The DOM readout computes the
 * same distance (see content/signals.ts), so the number and the picture agree.
 */
export function SensesStation() {
  const sensors = useRef<(Group | null)[]>([])
  const wall = useRef<Mesh>(null)
  const rings = useRef<(Mesh | null)[]>([])
  const wallX = useRef(SONAR_X + 8)
  const ringMats = useMemo(
    () =>
      Array.from(
        { length: PULSES * 2 },
        (_, i) =>
          new MeshBasicMaterial({
            color: i < PULSES ? '#e0874b' : '#3f9e72',
            transparent: true,
            opacity: 0,
            side: DoubleSide,
            blending: AdditiveBlending,
            depthWrite: false,
            toneMapped: false,
          }),
      ),
    [],
  )

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const b = scrollState.beat

    // Docking: each sensor drops in from above with a slight turn, eased.
    DOCK.forEach((d, i) => {
      const g = sensors.current[i]
      if (!g) return
      const t = progressIn(b, d.arrive - 0.1, d.arrive + 0.05)
      const e = 1 - (1 - t) ** 4 // quart out: fast arrival, soft landing
      g.position.set(d.at[0], d.at[1] + (1 - e) * 9, d.at[2] + (1 - e) * 4)
      g.rotation.set(d.rot[0] + (1 - e) * 0.8, d.rot[1] + (1 - e) * 1.2, d.rot[2])
      g.visible = t > 0
    })

    // The wall: appears once the HC-SR04 is docked, then tracks the scroll.
    const active = progressIn(b, 3.27, 3.33)
    wallX.current = damp(wallX.current, SONAR_X + wallDistanceCm(b), 5, dt)
    if (wall.current) {
      wall.current.position.x = wallX.current
      wall.current.scale.setScalar(Math.max(0.001, active))
    }

    // Pings: PULSES outgoing rings in flight at once, each followed by its echo.
    const span = wallX.current - SONAR_X
    const period = 1.4
    rings.current.forEach((r, i) => {
      if (!r) return
      const echo = i >= PULSES
      const k = i % PULSES
      const phase = ((clock.elapsedTime / period + k / PULSES) % 1) * 2 // 0..1 out, 1..2 back
      const out = clamp01(phase)
      const back = clamp01(phase - 1)
      const travel = echo ? 1 - back : out
      const showing = echo ? phase > 1 : phase <= 1
      const x = SONAR_X + travel * span
      r.position.set(x, 1.8, 0)
      const radius = 1 + travel * span * SPREAD
      r.scale.setScalar(radius)
      const m = r.material as MeshBasicMaterial
      m.opacity = showing ? active * (echo ? 0.35 : 0.8) * (1 - (echo ? back : out) * 0.6) : 0
    })
  })

  const board = getPart('breadboard')!

  return (
    <Station beat={3} position={STATIONS.senses}>
      <Suspense fallback={null}>
        <PartModel part={board} />
      </Suspense>
      {DOCK.map((d, i) => (
        <group
          key={d.id}
          ref={(el) => {
            sensors.current[i] = el
          }}
          visible={false}
        >
          <Suspense fallback={null}>
            <PartModel part={getPart(d.id)!} />
          </Suspense>
        </group>
      ))}
      {/* The target wall: a slab with a copper measurement edge. */}
      <mesh ref={wall} position={[SONAR_X + 8, 1.8, 0]}>
        <boxGeometry args={[0.4, 7, 9]} />
        <meshStandardMaterial color="#141a17" roughness={0.6} metalness={0.2} />
      </mesh>
      {ringMats.map((m, i) => (
        <mesh
          key={i}
          ref={(el) => {
            rings.current[i] = el
          }}
          rotation-y={Math.PI / 2}
          material={m}
        >
          <ringGeometry args={[0.92, 1, 64]} />
        </mesh>
      ))}
    </Station>
  )
}
