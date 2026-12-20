import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import { Box3, Color, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import type { Object3D } from 'three'
import { model } from '@/content/models'

/** 1 world unit = 10 mm. */
export const MM = 0.1

export interface Board {
  /** Cloned scene, centred on the origin and scaled to real size. */
  scene: Object3D
  /** Uniform scale applied to reach real size. */
  scale: number
  /** Offset that centres the model (apply to the wrapper group, in scaled units). */
  offset: Vector3
  /** Size after scaling, in world units. */
  size: Vector3
}

/**
 * Load a GLB from the manifest and put it on the shared real-world scale: the
 * longest horizontal side becomes `lengthMm` millimetres. Materials are tuned
 * once so every board answers the studio lighting the same way.
 */
export function useBoard(id: string): Board {
  const entry = model(id)
  const gltf = useGLTF(entry.url)

  return useMemo(() => {
    const scene = gltf.scene.clone(true)
    tune(scene)
    scene.updateMatrixWorld(true)
    const box = new Box3().setFromObject(scene)
    const raw = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    const scale = (entry.lengthMm * MM) / Math.max(raw.x, raw.z)
    return {
      scene,
      scale,
      offset: center.multiplyScalar(-scale),
      size: raw.multiplyScalar(scale),
    }
  }, [gltf.scene, entry.lengthMm])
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
    if (/metal|solder|silver|pin/.test(name)) {
      m.metalness = 1
      m.roughness = Math.min(m.roughness, 0.32)
    } else if (/gold|yellow/.test(name)) {
      m.color = new Color('#d9a64e')
      m.metalness = 1
      m.roughness = 0.26
    }
  })
}

export function preloadBoard(id: string) {
  useGLTF.preload(model(id).url)
}
