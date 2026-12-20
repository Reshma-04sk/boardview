/* eslint-disable react-hooks/immutability -- three.js objects built in useMemo are mutated every frame in useFrame by design (R3F); they never feed back into React render output. */
import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import { Box3, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import type { Object3D } from 'three'
import { getPart } from '@/content/registry'
import { motorDuty, relayClosed, servoAngle } from '@/content/signals'
import { scrollState } from '@/lib/scroll'
import { click } from '@/lib/sound'
import { damp } from '@/lib/timeline'
import { PartModel } from '../../parts/PartModel'
import { STATIONS } from '../path'
import { useBoard } from '../useBoard'
import { Station } from './common'

/**
 * Chapter 05 signature: scroll is the control signal. The SG90's horn turns to
 * the angle the scroll position commands (the DOM scope draws the matching PWM
 * pulse), then the DC motor spins up with its duty cycle, then the relay clicks.
 */
export function MotionStation() {
  return (
    <Station beat={4} position={STATIONS.motion}>
      <Suspense fallback={null}>
        <group position={[-3, 0, 0]} rotation={[0.25, 0.5, 0]}>
          <Servo />
        </group>
      </Suspense>
      <Suspense fallback={null}>
        <group position={[3, -0.5, 0]} rotation={[0.3, -0.4, 0]}>
          <Motor />
        </group>
      </Suspense>
      <Suspense fallback={null}>
        <group position={[7.5, 0.2, 1]} rotation={[0.7, -0.5, 0]}>
          <Relay />
        </group>
      </Suspense>
    </Station>
  )
}

/** The real SG90 GLB with its horn re-pivoted onto the output shaft. */
function Servo() {
  const board = useBoard('servo-sg90')
  const angle = useRef(0)

  // The artist's horn node (body.116) rotates about its own origin, which is not the
  // shaft. Measure the shaft cap (Object_20) and wrap the horn in a pivot there.
  const pivot = useMemo(() => {
    const root = board.object
    root.updateMatrixWorld(true)
    let horn: Object3D | undefined
    let shaft: Object3D | undefined
    root.traverse((o) => {
      if (!horn && o.name.startsWith('body.116')) horn = o
      if (!shaft && o.name === 'Object_20') shaft = o
    })
    if (!horn?.parent || !shaft) return null
    const centre = new Box3().setFromObject(shaft).getCenter(new Vector3())
    const parent = horn.parent
    const p = new Group()
    p.name = 'horn-pivot'
    parent.add(p)
    p.position.copy(parent.worldToLocal(centre.clone()))
    p.updateMatrixWorld(true)
    p.attach(horn) // keeps the horn's world pose, now relative to the pivot
    return p
  }, [board.object])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    // 0.1 s per 60° is the SG90's nominal speed; λ 9 approximates that response.
    angle.current = damp(angle.current, (servoAngle(scrollState.beat) * Math.PI) / 180, 9, dt)
    if (pivot) pivot.rotation.y = angle.current
  })

  return <primitive object={board.object} />
}

function Motor() {
  const group = useRef<Group>(null)
  const speed = useRef(0)
  const shaft = useRef<Object3D | null>(null)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    if (!shaft.current && group.current) {
      group.current.traverse((o) => {
        if (o.name === 'shaft' && o.parent?.name === 'shaft') shaft.current = o.parent
      })
    }
    speed.current = damp(speed.current, (motorDuty(scrollState.beat) / 255) * 40, 2.5, dt)
    if (shaft.current) shaft.current.rotation.x += speed.current * dt
  })

  return (
    <group ref={group}>
      <PartModel part={getPart('dc-motor')!} />
    </group>
  )
}

function Relay() {
  const group = useRef<Group>(null)
  const closed = useRef(false)
  const led = useRef<MeshStandardMaterial | null>(null)

  useFrame(() => {
    if (!led.current && group.current) {
      group.current.traverse((o) => {
        if (o instanceof Mesh && o.parent?.name === 'led') {
          // Own material so the glow doesn't leak to other relay instances.
          o.material = (o.material as MeshStandardMaterial).clone()
          led.current = o.material as MeshStandardMaterial
        }
      })
    }
    const now = relayClosed(scrollState.beat)
    if (now !== closed.current) {
      closed.current = now
      click(1) // the contact
    }
    if (led.current) led.current.emissiveIntensity = closed.current ? 3 : 0.05
  })

  return (
    <group ref={group}>
      <PartModel part={getPart('relay-module')!} />
    </group>
  )
}
