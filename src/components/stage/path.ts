import { lerp3, sample } from '@/lib/timeline'
import type { Keyframe, Vec3 } from '@/lib/timeline'

/**
 * The camera's route through the lab. One world unit is 10 mm, so the 65 mm
 * Pi Zero is 6.5 units long. Each chapter is a station; the camera eases
 * between stations with quart in-out (see timeline.ts), then CameraRig damps
 * it again so scroll jitter never reaches the lens.
 *
 * Phase 2 defines the hero precisely. Later chapters get their stations as
 * they are built; until then the camera drifts back from the hero board.
 */
export interface Shot {
  cam: Vec3
  look: Vec3
  /** Vertical field of view in degrees. Long lens (20–30°) for palm-sized parts. */
  fov: number
}

const mixShot = (a: Shot, b: Shot, t: number): Shot => ({
  cam: lerp3(a.cam, b.cam, t),
  look: lerp3(a.look, b.look, t),
  fov: a.fov + (b.fov - a.fov) * t,
})

/** Where each station sits in the world. */
export const STATIONS = {
  hero: [0, 0, 0] as Vec3,
}

export const SHOTS: Keyframe<Shot>[] = [
  // 01 Hero: long lens, slightly above, the board floating upper right of frame.
  { at: 0, value: { cam: [0, 3.2, 25], look: [0, -0.4, 0], fov: 22 } },
  // Leaving the hero: rise and pull back so the board recedes into the lab.
  { at: 1, value: { cam: [-6, 9, 44], look: [0, -1.5, 0], fov: 26 } },
  { at: 9, value: { cam: [-6, 9, 44], look: [0, -1.5, 0], fov: 26 } },
]

export function shotAt(beat: number): Shot {
  return sample(beat, SHOTS, mixShot)
}
