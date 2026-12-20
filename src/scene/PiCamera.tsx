import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  Box3,
  Color,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector3,
} from 'three'
import type { Group, Material, Object3D } from 'three'
import { scrollState } from '../lib/scroll'
import { currentPose } from '../lib/scroll'
import { damp } from '../lib/timeline'
import { anchors } from './anchors'
import { HOTSPOTS, PARTS } from './parts'

const MODEL_URL = '/models/pi-cam-v2.glb'
/** Largest dimension of the board after normalising, in world units. */
const MODEL_SIZE = 2.6

interface MovingPart {
  obj: Object3D
  base: Vector3
  /** Explode offset already converted into the parent's local space. */
  delta: Vector3
}

/**
 * The Raspberry Pi Camera board. Owns the model transform (rotation, offset,
 * explode) and smooths every value toward the pose for the current beat.
 */
export function PiCamera({ onReady }: { onReady?: () => void }) {
  const gltf = useGLTF(MODEL_URL)
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene])
  const outer = useRef<Group>(null) // pose rotation and offset
  const inner = useRef<Group>(null) // centring and scale, set once

  // Live (damped) values. Kept in a ref so the frame loop never triggers React renders.
  const live = useRef({ explode: 0, rot: new Vector3(), off: new Vector3(), intro: 0 })

  const setup = useMemo(() => {
    tuneMaterials(scene)

    // Centre the model on the origin and scale it to MODEL_SIZE.
    scene.updateMatrixWorld(true)
    const box = new Box3().setFromObject(scene)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    const scale = MODEL_SIZE / Math.max(size.x, size.y, size.z)

    return { scale, center }
  }, [scene])

  const parts = useRef<MovingPart[]>([])
  const anchorLocal = useRef(new Map<string, { obj: Object3D; local: Vector3 }>())

  // Resolve the parts once the centring group exists, so offsets are in normalised space.
  useLayoutEffect(() => {
    const root = inner.current
    if (!root) return
    root.updateMatrixWorld(true)
    const rootInv = new Matrix4().copy(root.matrixWorld).invert()

    parts.current = PARTS.flatMap(({ node, explode }) => {
      const obj = scene.getObjectByName(node)
      if (!obj?.parent) return []
      // Parent space relative to the normalised root, then invert it to map our offset in.
      const toParent = new Matrix4().multiplyMatrices(rootInv, obj.parent.matrixWorld).invert()
      const origin = new Vector3().applyMatrix4(toParent)
      // Offsets are in normalised (post-scale) units; the centring group's local space is
      // pre-scale model units, so undo the normalising scale first.
      const delta = new Vector3(...explode)
        .divideScalar(setup.scale)
        .applyMatrix4(toParent)
        .sub(origin)
      return [{ obj, base: obj.position.clone(), delta }]
    })

    // Each hotspot anchors to the centre of its part's bounding box, in the part's own space,
    // so the label follows the part when it explodes.
    anchorLocal.current.clear()
    for (const h of HOTSPOTS) {
      if (anchorLocal.current.has(h.node)) continue
      const obj = scene.getObjectByName(h.node)
      if (!obj) continue
      const c = new Box3().setFromObject(obj).getCenter(new Vector3())
      anchorLocal.current.set(h.node, { obj, local: obj.worldToLocal(c) })
      anchors.set(h.node, new Vector3())
    }
  }, [scene, setup])

  useEffect(() => {
    onReady?.()
  }, [onReady])

  // Dev only: expose the model so parts can be inspected from the console.
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __model: Object3D }).__model = scene
  }, [scene])

  useFrame(({ size }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20) // avoid a jump after a tab switch
    const pose = currentPose()
    const l = live.current

    l.explode = damp(l.explode, pose.explode, 4, dt)
    l.rot.set(
      damp(l.rot.x, pose.rot[0], 3, dt),
      damp(l.rot.y, pose.rot[1], 3, dt),
      damp(l.rot.z, pose.rot[2], 3, dt),
    )
    // Portrait screens stack text under the model instead of beside it: pull the board
    // toward the centre line and lift it into the upper half of the frame.
    const portrait = size.width < size.height
    const offX = portrait ? pose.offset[0] * 0.12 : pose.offset[0]
    const offY = portrait ? pose.offset[1] + 1.0 : pose.offset[1]
    l.off.set(
      damp(l.off.x, offX, 3, dt),
      damp(l.off.y, offY, 3, dt),
      damp(l.off.z, pose.offset[2], 3, dt),
    )
    l.intro = damp(l.intro, scrollState.intro, 2.2, dt)

    const g = outer.current
    if (g) {
      // A slow idle float keeps the hero alive while nobody scrolls.
      const t = performance.now() / 1000
      const float = Math.sin(t * 0.8) * 0.04
      // The intro lifts the board out of the dark: from 0.8 below and tilted back.
      const rise = (1 - l.intro) * -0.8
      g.rotation.set(l.rot.x - (1 - l.intro) * 0.6, l.rot.y, l.rot.z)
      g.position.set(l.off.x, l.off.y + float + rise, l.off.z)
      g.scale.setScalar(0.85 + 0.15 * l.intro)
    }

    for (const p of parts.current) {
      p.obj.position.copy(p.base).addScaledVector(p.delta, l.explode)
    }

    for (const [node, { obj, local }] of anchorLocal.current) {
      anchors.get(node)?.copy(local).applyMatrix4(obj.matrixWorld)
    }
  })

  return (
    <group ref={outer}>
      <group
        ref={inner}
        scale={setup.scale}
        position={[
          -setup.center.x * setup.scale,
          -setup.center.y * setup.scale,
          -setup.center.z * setup.scale,
        ]}
      >
        <primitive object={scene} />
      </group>
    </group>
  )
}

/**
 * The Sketchfab export uses flat, unlit-looking materials. Tune them so the
 * studio lighting reads: brushed gold pads, glossy solder, glassy lens.
 */
function tuneMaterials(root: Object3D) {
  const swap = new Map<Material, Material>()
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    o.castShadow = false
    o.receiveShadow = false
    const m = o.material as Material
    if (swap.has(m)) {
      o.material = swap.get(m)!
      return
    }
    if (!(m instanceof MeshStandardMaterial)) return
    const name = m.name.toLowerCase()
    m.envMapIntensity = 1.1
    if (name === 'gold') {
      m.color = new Color('#e8b65a')
      m.metalness = 1
      m.roughness = 0.28
    } else if (name === 'solder' || name === 'teardrop') {
      m.metalness = 1
      m.roughness = 0.22
    } else if (name === 'lentille') {
      // Lens glass: dark, clear-coated, slightly see-through.
      const glass = new MeshPhysicalMaterial({
        color: '#0b1018',
        metalness: 0.1,
        roughness: 0.04,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        transparent: true,
        opacity: 0.88,
        envMapIntensity: 2.2,
      })
      swap.set(m, glass)
      o.material = glass
    } else if (name === 'green' || name === 'material') {
      m.roughness = Math.min(m.roughness, 0.55)
    }
  })
}

useGLTF.preload(MODEL_URL)
