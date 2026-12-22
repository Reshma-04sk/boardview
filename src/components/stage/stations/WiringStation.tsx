import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  InstancedMesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { getPart } from '@/content/registry'
import { currentOn, wireDrawn } from '@/content/signals'
import { WIRES } from '@/content/wiring'
import { prefersReducedMotion } from '@/lib/motion'
import { scrollState } from '@/lib/scroll'
import { getUi, setUi } from '@/lib/store'
import type { Vec3 } from '@/lib/timeline'
import { PartModel } from '../../parts/PartModel'
import { STATIONS } from '../path'
import { Station } from './common'

/*
 * Bench layout (station-local units, 1 = 10 mm). The breadboard lies flat; the
 * HC-SR04 stands in it facing the camera; the Uno lies flat to the right, the Pi Zero behind it.
 */
const BREADBOARD: Vec3 = [-4, 0, 0]
const SENSOR: Vec3 = [-8.5, 1.8, -0.6]
const UNO: Vec3 = [9.5, 0.25, 0.4]
const PI: Vec3 = [10.5, 0.2, -7]
const PITCH = 0.254
const HOLE_Y = 0.42

/** Breadboard hole in the sensor pin's strip, a few holes toward the viewer. */
const hole = (i: number): Vec3 => [SENSOR[0] + (i - 1.5) * PITCH, HOLE_Y, SENSOR[2] + 1.2]

/**
 * Where each wire lands. Uno and Pi header positions are measured by eye from
 * the GLBs (their headers are not calibrated in the registry yet), so treat them
 * as illustrative to within a pin or two.
 */
const ENDS: { from: Vec3; to: Vec3; lift: number }[] = [
  { from: hole(0), to: [UNO[0] - 0.7, 0.55, UNO[2] + 2.45], lift: 2.2 }, // 5V (power header)
  { from: hole(1), to: [UNO[0] + 0.9, 0.55, UNO[2] - 2.45], lift: 3.4 }, // D9
  { from: hole(2), to: [UNO[0] + 0.65, 0.55, UNO[2] - 2.45], lift: 3.9 }, // D10
  { from: hole(3), to: [UNO[0] - 0.45, 0.55, UNO[2] + 2.45], lift: 1.6 }, // GND
  { from: [UNO[0] - 3.6, 0.6, UNO[2] - 1.2], to: [PI[0] - 0.9, 0.35, PI[2] + 1.6], lift: 3.5 }, // USB
]

const PER_WIRE = 9

function wirePath({ from, to, lift }: (typeof ENDS)[number]) {
  const a = new Vector3(...from)
  const b = new Vector3(...to)
  const mid = a.clone().lerp(b, 0.5)
  mid.y += lift
  // Leave each pin straight up before arcing over, like a real jumper.
  return new CatmullRomCurve3(
    [
      a,
      a.clone().add(new Vector3(0, lift * 0.45, 0)),
      mid,
      b.clone().add(new Vector3(0, lift * 0.45, 0)),
      b,
    ],
    false,
    'catmullrom',
    0.35,
  )
}

/**
 * Chapter 06 signature: the circuit gets wired as you scroll. Each jumper is a
 * tube laid down from the sensor's breadboard strip to its Uno pin, in netlist
 * order; when the last one lands the circuit closes and current flows along
 * every wire, in the direction its signal travels. Hover a wire to name its net
 * (the netlist in the DOM highlights the same row).
 */
export function WiringStation() {
  const reduced = useMemo(() => prefersReducedMotion(), [])
  const wires = useMemo(
    () =>
      WIRES.map((w, i) => {
        const curve = wirePath(ENDS[i])
        const usb = w.id === 'usb'
        const geometry = new TubeGeometry(curve, 96, usb ? 0.13 : 0.06, usb ? 10 : 8)
        const material = new MeshStandardMaterial({
          color: new Color(w.colour),
          roughness: usb ? 0.7 : 0.45,
          metalness: 0.05,
          emissive: new Color(w.colour),
          emissiveIntensity: 0,
        })
        geometry.setDrawRange(0, 0)
        return { wire: w, curve, geometry, material, length: geometry.index!.count }
      }),
    [],
  )
  const plugs = useMemo(
    () => new MeshStandardMaterial({ color: '#141716', roughness: 0.5, metalness: 0.1 }),
    [],
  )
  const sparks = useRef<InstancedMesh>(null)
  const sparkMat = useMemo(
    () =>
      new MeshBasicMaterial({
        color: '#ffb27a',
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  )
  const dummy = useMemo(() => new Object3D(), [])
  const point = useMemo(() => new Vector3(), [])
  const plugRefs = useRef<(Object3D | null)[]>([])

  useFrame(({ clock }) => {
    const b = scrollState.beat
    const hovered = getUi().hoverNet
    const live = currentOn(b, WIRES.length)

    wires.forEach((w, i) => {
      const t = wireDrawn(b, i)
      // Draw whole rings only: the index buffer runs along the tube, ring by ring.
      const ring = w.geometry.parameters.radialSegments * 6
      w.geometry.setDrawRange(0, Math.floor((w.length / ring) * t) * ring)
      const target = hovered === w.wire.id ? 0.9 : live ? 0.12 : 0
      w.material.emissiveIntensity += (target - w.material.emissiveIntensity) * 0.2
      // Both plugs appear when the wire starts; the far one when it lands.
      const p0 = plugRefs.current[i * 2]
      const p1 = plugRefs.current[i * 2 + 1]
      if (p0) p0.visible = t > 0
      if (p1) p1.visible = t >= 1
    })

    // Current: particles ride every wire once the circuit is closed.
    const mesh = sparks.current
    if (!mesh) return
    const time = clock.elapsedTime
    wires.forEach((w, i) => {
      for (let k = 0; k < PER_WIRE; k++) {
        const id = i * PER_WIRE + k
        if (!live || reduced) {
          dummy.scale.setScalar(0)
        } else {
          const speed = w.wire.id === 'usb' ? 0.35 : 0.22
          let u = (time * speed + k / PER_WIRE) % 1
          if (!w.wire.forward) u = 1 - u
          w.curve.getPointAt(u, point)
          dummy.position.copy(point)
          // Taper at the ends so particles emerge from the pins rather than pop.
          dummy.scale.setScalar(Math.min(1, u * 8, (1 - u) * 8))
        }
        dummy.updateMatrix()
        mesh.setMatrixAt(id, dummy.matrix)
      }
    })
    mesh.instanceMatrix.needsUpdate = true
  })

  const over = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const w = WIRES[i]
    setUi({ hoverNet: w.id, hoverPart: `${w.from} → ${w.to}` })
  }
  const out = () => setUi({ hoverNet: null, hoverPart: null })

  return (
    <Station beat={5} position={STATIONS.wiring}>
      <group position={BREADBOARD}>
        <Suspense fallback={null}>
          <PartModel part={getPart('breadboard')!} />
        </Suspense>
      </group>
      <group position={SENSOR}>
        <Suspense fallback={null}>
          <PartModel part={getPart('hc-sr04')!} />
        </Suspense>
      </group>
      <group position={UNO}>
        <Suspense fallback={null}>
          <PartModel part={getPart('arduino-uno')!} />
        </Suspense>
      </group>
      <group position={PI}>
        <Suspense fallback={null}>
          <PartModel part={getPart('pi-zero')!} />
        </Suspense>
      </group>

      {wires.map((w, i) => (
        <mesh
          key={w.wire.id}
          geometry={w.geometry}
          material={w.material}
          onPointerOver={over(i)}
          onPointerOut={out}
        />
      ))}
      {/* Dupont housings at both ends of every jumper. */}
      {ENDS.flatMap((e, i) =>
        [e.from, e.to].map((p, j) => (
          <mesh
            key={`${i}-${j}`}
            ref={(el) => {
              plugRefs.current[i * 2 + j] = el
            }}
            position={[p[0], p[1] + (WIRES[i].id === 'usb' ? 0.15 : 0.28), p[2]]}
            material={plugs}
            visible={false}
          >
            {WIRES[i].id === 'usb' ? (
              <boxGeometry args={[0.6, 0.3, 0.45]} />
            ) : (
              <boxGeometry args={[0.25, 0.55, 0.25]} />
            )}
          </mesh>
        )),
      )}
      <instancedMesh
        ref={sparks}
        args={[new SphereGeometry(0.075, 10, 10), sparkMat, WIRES.length * PER_WIRE]}
        frustumCulled={false}
      />
    </Station>
  )
}
