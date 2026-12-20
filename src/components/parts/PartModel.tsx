'use client'

import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import { Box3, Matrix4, Vector3 } from 'three'
import type { Group, Object3D } from 'three'
import type { Part } from '@/content/registry'
import type { Vec3 } from '@/lib/timeline'
import { damp } from '@/lib/timeline'
import { MM, useGlbModel } from '../stage/useBoard'
import type { GlbRef } from '../stage/useBoard'
import { createExplode } from './explode'
import { buildProcedural } from './procedural'

export interface PinMarker {
  key: string
  name: string
  fn: string
  header: string
  position: Vec3
}

/**
 * Pin markers for a procedural model: every mesh the builder tagged with
 * `userData.pin` (an index into the flattened registry pinout) gets a marker at
 * its tip, so the dot always sits on the metal.
 */
function taggedMarkers(object: Object3D, part: Part): PinMarker[] {
  const flat = part.pinout.flatMap((h, hi) =>
    h.pins.map((pin, i) => ({ pin, key: `${hi}-${i}`, header: h.label ?? 'Pins' })),
  )
  object.updateMatrixWorld(true)
  const inv = new Matrix4().copy(object.matrixWorld).invert()
  const out: PinMarker[] = []
  object.traverse((o) => {
    const index = o.userData.pin as number | undefined
    if (index === undefined || !flat[index]) return
    const box = new Box3().setFromObject(o).applyMatrix4(inv)
    const c = box.getCenter(new Vector3())
    // Bottom tip for leads that hang down; the centre for everything else.
    const tip = box.max.y - box.min.y > box.max.x - box.min.x ? new Vector3(c.x, box.min.y, c.z) : c
    const f = flat[index]
    out.push({
      key: f.key,
      name: f.pin.name,
      fn: f.pin.fn,
      header: f.header,
      position: [tip.x, tip.y, tip.z],
    })
  })
  return out
}

/** Evenly spaced pin positions (world units) for every calibrated header. */
export function pinMarkers(part: Part): PinMarker[] {
  return part.pinout.flatMap((h, hi) => {
    if (!h.from || !h.to) return []
    const n = h.pins.length
    return h.pins.map((pin, i) => {
      const t = n === 1 ? 0.5 : i / (n - 1)
      const at = h.from!.map((v, k) => (v + (h.to![k] - v) * t) * MM) as Vec3
      return {
        key: `${hi}-${i}`,
        name: pin.name,
        fn: pin.fn,
        header: h.label ?? 'Pins',
        position: at,
      }
    })
  })
}

/** Which pins have a 3D position: tagged meshes for procedural parts, calibrated headers for GLBs. */
export function hasPinMarkers(part: Part): Set<string> {
  if (part.model.kind === 'procedural') {
    const object = buildProcedural(part.model.builder)
    return new Set(taggedMarkers(object, part).map((m) => m.key))
  }
  return new Set(pinMarkers(part).map((m) => m.key))
}

interface PartModelProps {
  part: Part
  /** Target explode amount, 0..1. The model eases toward it. */
  explode?: number
  /** Show hoverable pin markers. */
  pins?: boolean
  /** Pin key highlighted from outside (e.g. hovering the pinout list). */
  activePin?: string | null
  onPinHover?: (key: string | null) => void
}

/** Any registered part, GLB or procedural, at real size with explode and pins. */
export function PartModel(props: PartModelProps) {
  return props.part.model.kind === 'glb' ? (
    <GlbPart {...props} glb={props.part.model} />
  ) : (
    <ProceduralPart {...props} />
  )
}

function GlbPart(props: PartModelProps & { glb: GlbRef }) {
  const board = useGlbModel(props.glb)
  return <ModelBody {...props} object={board.object} procedural={false} />
}

function ProceduralPart(props: PartModelProps) {
  const object = useMemo(
    () =>
      buildProcedural(
        (props.part.model as { builder: Parameters<typeof buildProcedural>[0] }).builder,
      ),
    [props.part.model],
  )
  return <ModelBody {...props} object={object} procedural />
}

function ModelBody({
  part,
  object,
  procedural,
  explode = 0,
  pins = false,
  activePin = null,
  onPinHover,
}: PartModelProps & { object: Object3D; procedural: boolean }) {
  const rig = useMemo(() => createExplode(object, procedural), [object, procedural])
  const amount = useRef(0)
  const group = useRef<Group>(null)
  const markers = useMemo(
    () => (procedural ? taggedMarkers(object, part) : pinMarkers(part)),
    [procedural, object, part],
  )
  const [hovered, setHovered] = useState<string | null>(null)
  // Marker size follows the part: a pin dot on a 10 mm chip and on a 165 mm board should read the same.
  const dot = useMemo(() => {
    const s = new Box3().setFromObject(object).getSize(new Vector3())
    return Math.max(s.x, s.y, s.z) * 0.022
  }, [object])
  const active = activePin ?? hovered

  useFrame((_, dt) => {
    const next = damp(amount.current, explode, 4, Math.min(dt, 1 / 20))
    if (Math.abs(next - amount.current) > 1e-4) {
      amount.current = next
      rig.apply(next)
    }
  })

  const hover = (key: string | null) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHovered(key)
    onPinHover?.(key)
  }

  return (
    <group ref={group}>
      <primitive object={object} />
      {pins &&
        markers.map((m) => {
          const on = active === m.key
          return (
            <group key={m.key} position={m.position}>
              <mesh onPointerOver={hover(m.key)} onPointerOut={hover(null)} scale={on ? 1.6 : 1}>
                <sphereGeometry args={[dot, 16, 16]} />
                <meshBasicMaterial color={on ? '#e0874b' : '#3f9e72'} toneMapped={false} />
              </mesh>
              {on && (
                <Html
                  center
                  position={[0, 0.45, 0]}
                  zIndexRange={[30, 0]}
                  style={{ pointerEvents: 'none' }}
                >
                  <div className="label whitespace-nowrap rounded-sm border border-copper/60 bg-void/90 px-2.5 py-1.5 text-bone">
                    <span className="text-copper">{m.name}</span>
                    <span className="ml-2 text-bone-dim normal-case tracking-normal">{m.fn}</span>
                  </div>
                </Html>
              )}
            </group>
          )
        })}
    </group>
  )
}
