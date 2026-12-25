import { lerp3, quartInOut, sample } from '@/lib/timeline'
import type { Keyframe, Vec3 } from '@/lib/timeline'

/**
 * The camera's route through the lab. One world unit is 10 mm, so the 65 mm
 * Pi Zero is 6.5 units long. Each chapter is a station; the camera eases
 * between stations with quart in-out (see timeline.ts), then CameraRig damps
 * it again so scroll jitter never reaches the lens.
 *
 * Chapters 08 and 09 are mostly DOM, so the camera stays wide and dim there.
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
  wiring: [300, 0, 0] as Vec3,
  talk: [360, 0, 0] as Vec3,
  /** Chapters 08 and 09 are DOM-led; the camera climbs over the floor between here and power. */
  gallery: [420, 0, 0] as Vec3,
  power: [480, 0, 0] as Vec3,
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
  { at: 2.45, value: at(STATIONS.teardown, [-6.5, 11, 24], [-2, 2, 0], 29) },
  // Held until the pinned window ends (2.67), so the callouts stay clear of the copy.
  { at: 2.68, value: at(STATIONS.teardown, [-6.5, 11, 24], [-2, 2, 0], 29) },
  // 04 Senses: the breadboard bench, right of the readout cards, with room for the sonar wall.
  { at: 3, value: at(STATIONS.senses, [-2, 12, 46], [-2, 0, 0], 26) },
  { at: 3.72, value: at(STATIONS.senses, [-3, 11, 50], [-3, 0, 0], 26) },
  // 05 Motion: actuators in a row, low and close.
  { at: 4, value: at(STATIONS.motion, [-4, 6, 30], [-4, 0, 0], 24) },
  { at: 4.62, value: at(STATIONS.motion, [-1, 7, 30], [-4, 0, 0], 24) },
  // 06 Wiring: the bench from above the sensor end, then along the wires to the Pi.
  // The bench sits right of centre, clear of the netlist on the left.
  { at: 5, value: at(STATIONS.wiring, [-9, 32, 40], [-7, 0, -1], 28) },
  { at: 5.3, value: at(STATIONS.wiring, [-6, 30, 42], [-6, 0, -1], 28) },
  { at: 5.62, value: at(STATIONS.wiring, [-3, 30, 40], [-5, 0, -2], 28) },
  // 07 Talk: radios on an arc, the cloud above; tilt up as the packets rise.
  // The panel takes the right; the radios sit left of centre.
  { at: 6, value: at(STATIONS.talk, [3, 17, 48], [4, 2, 0], 28) },
  { at: 6.62, value: at(STATIONS.talk, [3, 18, 48], [4, 4, 0], 30) },
  // 08 Fundamentals: the stage steps back to the floor so the gallery has the screen.
  { at: 7, value: at(STATIONS.gallery, [0, 34, 34], [0, 0, 0], 30) },
  // 09 Projects: high over the dark build, waiting for the switch.
  { at: 8, value: at(STATIONS.power, [0, 30, 46], [0, 0, 0], 26) },
  // 10 Power on: down to the bench. The outro then pulls back (CameraRig reads scrollState.outro).
  { at: 9, value: at(STATIONS.power, [0, 15, 40], [0, -4, 0], 24) },
]

/** Chapter 10: how far the camera pulls back as the outro scrolls (multiplies the offset). */
export function outroPullback(outro: number): number {
  return 1 + 0.45 * quartInOut(outro)
}

/**
 * Desktop shots sit off-centre to clear the text columns. On portrait screens the copy is
 * below the scene instead, so this slides those shots sideways to centre the subject.
 */
const PORTRAIT_SHIFT: Keyframe<number>[] = [
  { at: 1.75, value: 0 },
  { at: 2, value: 2.5 },
  { at: 2.45, value: 1.5 },
  { at: 2.68, value: 1.5 },
  { at: 3, value: 3 },
  { at: 3.72, value: 4 },
  { at: 4, value: 0 },
]

export function portraitShift(beat: number): number {
  return sample(beat, PORTRAIT_SHIFT, (a, b, t) => a + (b - a) * t)
}

export function shotAt(beat: number): Shot {
  return sample(beat, SHOTS, mixShot)
}
