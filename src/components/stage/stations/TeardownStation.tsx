/* eslint-disable react-hooks/immutability -- three.js objects built in useMemo are mutated every frame in useFrame by design (R3F); they never feed back into React render output. */
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, Box3, Mesh, MeshBasicMaterial, Plane, Vector3 } from 'three'
import type { Group, Material, Object3D } from 'three'
import { scrollState } from '@/lib/scroll'
import { getUi } from '@/lib/store'
import { damp, lerp, progressIn, rangeOpacity } from '@/lib/timeline'
import { createExplode } from '../../parts/explode'
import { STATIONS } from '../path'
import { stagePortal } from '../portal'
import { useBoard } from '../useBoard'
import { Station } from './common'

/** Callouts: node-name prefix in the Pi Zero GLB → label. All open to the left, away from the parts list. */
const CALLOUTS = [
  { prefix: 'Processor', label: 'BCM2835 SoC', side: -1 },
  { prefix: 'GPIO', label: '40-pin GPIO header', side: -1 },
  { prefix: 'SDcardReader', label: 'microSD slot', side: -1 },
  { prefix: 'MiniHDMI', label: 'Mini HDMI', side: -1 },
  { prefix: 'MicroUSB', label: 'Micro USB · OTG / power', side: -1 },
]

/** Half the board's length plus margin, in world units: the scan sweeps from −SWEEP to +SWEEP. */
const SWEEP = 4.2

/**
 * Chapter 03 signature: an x-ray scan. Two copies of the real Pi Zero share one
 * clipping plane that sweeps across the board: in front of it the board is
 * solid, behind it a copper wireframe. Then the parts lift apart with callouts.
 * The DOM's x-ray toggle (UI store) can hold the wireframe on.
 */
export function TeardownStation() {
  const solid = useBoard('pi-zero')
  const xray = useBoard('pi-zero')
  const scan = useRef(-SWEEP)
  const explodeT = useRef(0)
  const line = useRef<Mesh>(null)
  const labels = useRef<(HTMLDivElement | null)[]>([])

  // One clipping plane per copy; their constants are updated every frame.
  const planes = useMemo(
    () => ({
      solid: new Plane(new Vector3(1, 0, 0), 0),
      xray: new Plane(new Vector3(-1, 0, 0), 0),
    }),
    [],
  )

  const setup = useMemo(() => {
    // The solid copy gets its own materials, so clipping never leaks into the hero board.
    solid.object.traverse((o) => {
      if (!(o instanceof Mesh)) return
      const m = (o.material as Material).clone()
      m.clippingPlanes = [planes.solid]
      o.material = m
    })
    const wire = new MeshBasicMaterial({
      color: '#e0874b',
      wireframe: true,
      transparent: true,
      opacity: 0.55,
      blending: AdditiveBlending,
      depthWrite: false,
      clippingPlanes: [planes.xray],
      toneMapped: false,
    })
    xray.object.traverse((o) => {
      if (o instanceof Mesh) o.material = wire
    })
    const rigs = [createExplode(solid.object, false), createExplode(xray.object, false)]
    // Anchor points for the callouts: centre of each named node, in model space.
    const anchors = CALLOUTS.map((c) => {
      let found: Object3D | undefined
      solid.object.traverse((o) => {
        if (!found && o.name.startsWith(c.prefix)) found = o
      })
      return found
    })
    return { rigs, anchors }
  }, [solid.object, xray.object, planes])

  const anchorPos = useRef(CALLOUTS.map(() => new Vector3()))
  const group = useRef<Group>(null)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const b = scrollState.beat
    // Pinned window is 2 → 2.67 (300vh section). Scan in (2.02 → 2.2), scan back out
    // (2.25 → 2.33), unless the toggle holds x-ray on.
    const auto = progressIn(b, 2.02, 2.2) - progressIn(b, 2.25, 2.33)
    const target = getUi().xray ? 1 : auto
    scan.current = damp(scan.current, lerp(-SWEEP, SWEEP, target), 5, dt)
    const worldX = STATIONS.teardown[0] + scan.current
    planes.solid.constant = -worldX
    planes.xray.constant = worldX
    if (line.current) {
      line.current.position.x = scan.current
      const edge = target > 0.02 && target < 0.98 ? 1 : 0
      const m = line.current.material as MeshBasicMaterial
      m.opacity = damp(m.opacity, edge * 0.4, 6, dt)
    }

    explodeT.current = damp(explodeT.current, progressIn(b, 2.32, 2.5), 4, dt)
    setup.rigs.forEach((r) => r.apply(explodeT.current))

    // Callouts follow their parts as they lift.
    const op = rangeOpacity(b, [2.45, 2.85])
    setup.anchors.forEach((a, i) => {
      const el = labels.current[i]
      if (!a || !el) return
      new Box3().setFromObject(a).getCenter(anchorPos.current[i])
      group.current?.worldToLocal(anchorPos.current[i])
      el.style.opacity = String(op)
      el.style.visibility = op > 0.01 ? 'visible' : 'hidden'
    })
  })

  return (
    <Station beat={2} position={STATIONS.teardown}>
      <group ref={group} rotation={[0.5, -0.35, 0]}>
        <primitive object={solid.object} />
        <primitive object={xray.object} />
        {/* The scan blade: a thin additive copper sheet at the clipping plane. */}
        <mesh ref={line} rotation-y={Math.PI / 2}>
          <planeGeometry args={[5, 2.2]} />
          <meshBasicMaterial
            color="#e0874b"
            transparent
            opacity={0}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        {CALLOUTS.map((c, i) => (
          <Callout
            key={c.prefix}
            index={i}
            label={c.label}
            side={c.side}
            anchors={anchorPos}
            labels={labels}
          />
        ))}
      </group>
    </Station>
  )
}

function Callout({
  index,
  label,
  side,
  anchors,
  labels,
}: {
  index: number
  label: string
  side: number
  anchors: React.RefObject<Vector3[]>
  labels: React.RefObject<(HTMLDivElement | null)[]>
}) {
  const g = useRef<Group>(null)
  useFrame(() => {
    const p = anchors.current?.[index]
    if (p && g.current) g.current.position.copy(p)
  })
  return (
    <group ref={g}>
      <Html
        portal={stagePortal as React.RefObject<HTMLElement>}
        zIndexRange={[20, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div
          ref={(el) => {
            if (labels.current) labels.current[index] = el
          }}
          className={`label flex items-center whitespace-nowrap text-bone ${side < 0 ? 'flex-row-reverse' : ''}`}
          style={{
            opacity: 0,
            transform: `translate(${side < 0 ? 'calc(-100% + 4px)' : '-4px'}, -50%)`,
          }}
        >
          <span className="size-2 shrink-0 rounded-full bg-copper shadow-[0_0_12px_var(--color-copper)]" />
          <span className="h-px w-5 bg-gradient-to-r from-copper to-bone/50 md:w-14" />
          <span className="border border-bone-faint bg-void/80 px-2.5 py-1.5 backdrop-blur-sm">
            <span className="text-copper md:mr-2">{String(index + 1).padStart(2, '0')}</span>
            {/* Phones show the number only; the list below names the parts. */}
            <span className="hidden md:inline">{label}</span>
          </span>
        </div>
      </Html>
    </group>
  )
}
