import { Box3, Matrix4, Mesh, Vector3 } from 'three'
import type { Object3D } from 'three'

export interface ExplodeRig {
  /** Move every part to t (0 = assembled, 1 = fully exploded). */
  apply(t: number): void
}

interface Mover {
  obj: Object3D
  base: Vector3
  delta: Vector3
}

/**
 * Exploded view for any part.
 *
 * - Procedural parts declare their own offsets: groups with `userData.explode`
 *   (millimetres, in the builder's local space).
 * - GLBs get a generic layout: the biggest mesh (the PCB) stays put; every other
 *   mesh lifts along +Y in proportion to how high it already sits, and spreads a
 *   little outward from the centre. Offsets are computed in the model's frame
 *   and converted into each mesh's parent space, so odd Sketchfab hierarchies
 *   (rotated, non-uniformly scaled groups) still separate cleanly.
 */
export function createExplode(root: Object3D, procedural: boolean): ExplodeRig {
  root.updateMatrixWorld(true)
  const movers: Mover[] = []

  if (procedural) {
    root.traverse((o) => {
      const e = o.userData.explode as [number, number, number] | undefined
      if (e) movers.push({ obj: o, base: o.position.clone(), delta: new Vector3(...e) })
    })
    return makeRig(movers)
  }

  const rootInv = new Matrix4().copy(root.matrixWorld).invert()
  const modelBox = new Box3().setFromObject(root).applyMatrix4(rootInv)
  const size = modelBox.getSize(new Vector3())
  const length = Math.max(size.x, size.y, size.z)

  const meshes: { mesh: Mesh; box: Box3; area: number }[] = []
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const box = new Box3().setFromObject(o).applyMatrix4(rootInv)
    const s = box.getSize(new Vector3())
    meshes.push({ mesh: o, box, area: s.x * s.z })
  })
  if (meshes.length < 2) return makeRig([])
  const base = meshes.reduce((a, b) => (b.area > a.area ? b : a))

  for (const { mesh, box } of meshes) {
    if (mesh === base.mesh || !mesh.parent) continue
    const c = box.getCenter(new Vector3())
    // How high the part already sits, 0 (bottom) to 1 (top): higher parts travel further.
    const height = size.y > 0 ? (c.y - modelBox.min.y) / size.y : 0.5
    const lift = length * (0.12 + 0.45 * height)
    const world = new Vector3(c.x * 0.35, lift, c.z * 0.35)
    // Model-frame offset → mesh parent's local space (linear part only).
    const toParent = new Matrix4().multiplyMatrices(rootInv, mesh.parent.matrixWorld).invert()
    const origin = new Vector3().applyMatrix4(toParent)
    const delta = world.applyMatrix4(toParent).sub(origin)
    movers.push({ obj: mesh, base: mesh.position.clone(), delta })
  }
  return makeRig(movers)
}

function makeRig(movers: Mover[]): ExplodeRig {
  return {
    apply(t: number) {
      for (const m of movers) m.obj.position.copy(m.base).addScaledVector(m.delta, t)
    },
  }
}
