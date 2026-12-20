import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import { Box3, Color, Euler, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import type { Object3D } from 'three'
import { model } from '@/content/models'
import { getPart } from '@/content/registry'
import type { ModelRef } from '@/content/registry'

/** 1 world unit = 10 mm. */
export const MM = 0.1

export type GlbRef = Extract<ModelRef, { kind: 'glb' }>

export interface Board {
  /** Wrapper holding the cloned scene, oriented to its front pose, centred and at real size. */
  object: Group
  /** Size in world units, after orientation. */
  size: Vector3
}

/**
 * Load a registered GLB and put it on the shared real-world scale: its longest
 * dimension becomes `lengthMm` millimetres, it is rotated into its front pose
 * and centred on the origin. Materials are tuned so every model answers the
 * studio lighting the same way.
 */
export function useGlbModel(ref: GlbRef): Board {
  const gltf = useGLTF(model(ref.glb).url)
  return useMemo(() => normalise(gltf.scene, ref), [gltf.scene, ref])
}

/** Same, by registry id. */
export function useBoard(partId: string): Board {
  const part = getPart(partId)
  if (!part || part.model.kind !== 'glb') throw new Error(`${partId} has no GLB model`)
  return useGlbModel(part.model)
}

function normalise(source: Object3D, ref: GlbRef): Board {
  const scene = source.clone(true)
  if (ref.hide?.length) {
    const patterns = ref.hide.map((h) => new RegExp(h))
    const drop: Object3D[] = []
    scene.traverse((o) => {
      if (patterns.some((re) => re.test(o.name))) drop.push(o)
    })
    drop.forEach((o) => o.removeFromParent())
  }
  tune(scene)
  const oriented = new Group()
  if (ref.rotation) oriented.rotation.copy(new Euler(...ref.rotation))
  oriented.add(scene)
  oriented.updateMatrixWorld(true)

  const box = new Box3().setFromObject(oriented)
  const raw = box.getSize(new Vector3())
  const scale = (ref.lengthMm * MM) / Math.max(raw.x, raw.y, raw.z)
  const center = box.getCenter(new Vector3())

  const object = new Group()
  object.name = `model:${ref.glb}`
  oriented.position.copy(center.multiplyScalar(-1))
  const scaled = new Group()
  scaled.scale.setScalar(scale)
  scaled.add(oriented)
  object.add(scaled)
  return { object, size: raw.multiplyScalar(scale) }
}

/** Metals get real metalness; everything gets environment reflections. */
function tune(root: Object3D) {
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    o.castShadow = false
    o.receiveShadow = false
    const m = o.material
    if (!(m instanceof MeshStandardMaterial)) return
    const name = m.name.toLowerCase()
    m.envMapIntensity = 1
    if (/metal|solder|silver|chrome|pin/.test(name)) {
      m.metalness = 1
      m.roughness = Math.min(m.roughness, 0.32)
    } else if (/gold|yellow/.test(name) && m.map === null) {
      m.color = new Color('#d9a64e')
      m.metalness = 1
      m.roughness = 0.26
    }
  })
}
