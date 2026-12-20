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

/** Where each station sits in the world: one every 60 units (600 mm) along X. */
export const STATIONS = {
  hero: [0, 0, 0] as Vec3,
  brains: [60, 0, 0] as Vec3,
  teardown: [120, 0, 0] as Vec3,
  senses: [180, 0, 0] as Vec3,
  motion: [240, 0, 0] as Vec3,
}

const at = (station: Vec3, cam: Vec3, look: Vec3 = [0, 0, 0], fov = 24): Shot => ({
  cam: [station[0] + cam[0], station[1] + cam[1], station[2] + cam[2]],
  look: [station[0] + look[0], station[1] + look[1], station[2] + look[2]],
  fov,
})

export const SHOTS: Keyframe<Shot>[] = [
  // 01 Hero: long lens, slightly above, the board floating upper centre.
  { at: 0, value: { cam: [0, 3.2, 25], look: [0, -0.4, 0], fov: 22 } },
  // 02 Brains: the turntable from above the rim, held while it turns.
  { at: 1, value: at(STATIONS.brains, [-9, 10, 42], [-9, -0.5, 0], 26) },
  { at: 1.75, value: at(STATIONS.brains, [-7, 9, 41], [-9, -0.5, 0], 26) },
  // 03 Teardown: close on the Pi Zero for the scan, then back off for the explode.
  { at: 2, value: at(STATIONS.teardown, [-2.5, 9, 18], [-2.5, 0, 0], 24) },
  { at: 2.3, value: at(STATIONS.teardown, [-4.5, 8, 18], [-2.5, 0.5, 0], 24) },
  { at: 2.6, value: at(STATIONS.teardown, [-7, 11, 24], [-2.5, 2, 0], 26) },
  // 04 Senses: the breadboard bench, wide enough for the sonar wall.
  { at: 3, value: at(STATIONS.senses, [-2, 12, 46], [-2, 0, 0], 26) },
  { at: 3.72, value: at(STATIONS.senses, [2, 11, 50], [2, 0, 0], 26) },
  // 05 Motion: actuators in a row, low and close.
  { at: 4, value: at(STATIONS.motion, [-4, 6, 30], [-4, 0, 0], 24) },
  { at: 4.62, value: at(STATIONS.motion, [-1, 7, 30], [-4, 0, 0], 24) },
  // 06–10 are built in the next phase; hold a wide view until then.
  { at: 5.4, value: at(STATIONS.motion, [0, 14, 52], [0, 0, 0], 28) },
  { at: 9, value: at(STATIONS.motion, [0, 14, 52], [0, 0, 0], 28) },
]

export function shotAt(beat: number): Shot {
  return sample(beat, SHOTS, mixShot)
}
