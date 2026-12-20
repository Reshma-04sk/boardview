/**
 * Scroll "beats" and 3D keyframes.
 *
 * The page is a list of sections, each marked with `data-beat`. When the top of
 * section i reaches the top of the viewport, the beat is exactly i. Between two
 * section tops the beat moves linearly, so a 400vh sticky section spreads one
 * beat across four screens of scrolling. The 3D scene never reads scroll
 * positions directly: it only reads the beat and asks `poseAt` what to show.
 * That keeps camera choreography in one table and makes it unit-testable.
 */

export type Vec3 = [number, number, number]

/** Everything the scene needs to draw one frame of the story. */
export interface Pose {
  /** Camera position, in world units. */
  cam: Vec3
  /** Point the camera looks at. */
  look: Vec3
  /** Model rotation as Euler XYZ, in radians. */
  rot: Vec3
  /** Model position offset, used to push the board off-centre opposite the text. */
  offset: Vec3
  /** 0 = assembled, 1 = fully exploded. */
  explode: number
  /** Coloured rim light strength, 0 to 1. */
  rim: number
}

export interface Keyframe {
  at: number
  pose: Pose
}

/** Section indices, in page order. Keep in sync with the `data-beat` attributes. */
export const BEAT = {
  hero: 0,
  specs: 1,
  teardown: 2,
  gallery: 3,
  columns: 4,
  numbers: 5,
  outro: 6,
} as const

/** Keyframe shorthand: look at the origin, assembled, unless the pose says otherwise. */
function k(
  at: number,
  pose: Partial<Pose> & Pick<Pose, 'cam' | 'rot' | 'offset' | 'rim'>,
): Keyframe {
  return { at, pose: { look: [0, 0, 0], explode: 0, ...pose } }
}

/**
 * The story. Each beat changes one main thing:
 * hero (three-quarter view) → lens close-up → sensor reveal → connector →
 * explode → recede behind the gallery → slow drift → face the viewer.
 */
export const KEYFRAMES: Keyframe[] = [
  // Model space: the board lies in XY and the lens looks down +Z, so rot = 0 faces the viewer.
  // Hero: three-quarter view, board on the right, text on the left.
  k(0, { cam: [0, 0.1, 7.6], rot: [-0.32, -0.62, 0.1], offset: [1.45, 0, 0], rim: 1 }),
  // Specs 1: push in on the lens, square to the camera.
  k(1.0, { cam: [0, 0, 4.4], rot: [0.05, -0.12, 0.04], offset: [1.2, -0.05, 0], rim: 0.7 }),
  k(1.28, { cam: [0, 0, 4.1], rot: [0.08, -0.22, 0.06], offset: [1.2, -0.05, 0], rim: 0.7 }),
  // Specs 2: lift the lens stack to reveal the IMX219 die underneath.
  k(1.45, {
    cam: [0, 0.2, 6.2],
    rot: [-0.55, -0.45, 0.05],
    offset: [1.45, 0.1, 0],
    explode: 0.55,
    rim: 0.85,
  }),
  k(1.62, {
    cam: [0, 0.2, 6.2],
    rot: [-0.6, -0.55, 0.05],
    offset: [1.45, 0.1, 0],
    explode: 0.55,
    rim: 0.85,
  }),
  // Specs 3: swing round to the ribbon connector on the +X edge.
  k(1.8, { cam: [0, 0.3, 5.4], rot: [-0.25, -1.05, 0], offset: [1.0, 0, 0], rim: 1 }),
  k(1.95, { cam: [0, 0.3, 5.4], rot: [-0.25, -1.2, 0], offset: [1.0, 0, 0], rim: 1 }),
  // Teardown: side-on, model on the left, then pull the layers apart along the lens axis.
  k(2.05, { cam: [0, 0.3, 8], rot: [-0.15, 0.85, 0], offset: [-1.7, -0.1, 0], rim: 0.15 }),
  k(2.75, {
    cam: [0, 0.5, 8.4],
    rot: [-0.2, 1.0, 0],
    offset: [-2.0, -0.1, 0],
    explode: 1,
    rim: 0.15,
  }),
  k(2.95, {
    cam: [0, 0.5, 8.4],
    rot: [-0.2, 1.08, 0],
    offset: [-2.0, -0.1, 0],
    explode: 1,
    rim: 0.15,
  }),
  // Gallery: reassemble and recede behind the horizontal cards.
  k(3.2, {
    cam: [0, 0, 10],
    rot: [-0.3, -0.2, -0.2],
    offset: [0, 0.4, -3],
    explode: 0.2,
    rim: 0.4,
  }),
  k(3.9, { cam: [0, 0, 10], rot: [-0.3, 1.8, -0.2], offset: [0, 0.4, -3], explode: 0.2, rim: 0.4 }),
  // Columns and numbers: a slow drift in the background.
  k(4.3, { cam: [0, 0, 9], rot: [0.3, 2.6, 0.2], offset: [0, 0, -2.5], rim: 0.5 }),
  k(5.3, { cam: [0, 0, 9], rot: [-0.2, 4.4, 0.1], offset: [2.4, -0.2, -4], rim: 0.4 }),
  // Outro: face the viewer, centred above the headline, full rim.
  k(6, { cam: [0, 0, 12], rot: [0, 2 * Math.PI, 0], offset: [0, 1.75, 0], rim: 0.8 }),
]

/** Smoothstep easing, so the camera eases into and out of every keyframe. */
export function smoothstep(t: number): number {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
]

/** Pose at a fractional beat. Holds the first and last keyframe outside the range. */
export function poseAt(beat: number, keys: Keyframe[] = KEYFRAMES): Pose {
  if (keys.length === 0) throw new Error('poseAt needs at least one keyframe')
  if (beat <= keys[0].at) return keys[0].pose
  const last = keys[keys.length - 1]
  if (beat >= last.at) return last.pose

  let i = 0
  while (i < keys.length - 2 && beat > keys[i + 1].at) i++
  const a = keys[i]
  const b = keys[i + 1]
  const t = smoothstep((beat - a.at) / (b.at - a.at))
  return {
    cam: lerp3(a.pose.cam, b.pose.cam, t),
    look: lerp3(a.pose.look, b.pose.look, t),
    rot: lerp3(a.pose.rot, b.pose.rot, t),
    offset: lerp3(a.pose.offset, b.pose.offset, t),
    explode: lerp(a.pose.explode, b.pose.explode, t),
    rim: lerp(a.pose.rim, b.pose.rim, t),
  }
}

/**
 * Map a scroll position to a beat. `stops[i]` is the scroll position where
 * section i reaches the top of the viewport. The last stop is clamped by the
 * caller to the maximum scroll, so the final beat is always reachable.
 */
export function beatFromScroll(y: number, stops: number[]): number {
  if (stops.length === 0) return 0
  if (y <= stops[0]) return 0
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i]
    const b = stops[i + 1]
    if (y < b) return b > a ? i + (y - a) / (b - a) : i + 1
  }
  return stops.length - 1
}

/**
 * Frame-rate independent exponential smoothing (same curve as THREE.MathUtils.damp).
 * `lambda` is the response speed: higher is snappier.
 */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return lerp(current, target, 1 - Math.exp(-lambda * dt))
}

/** True when a beat lies inside [from, to]. Used for hotspot and label visibility. */
export function inRange(beat: number, [from, to]: [number, number]): boolean {
  return beat >= from && beat <= to
}

/** Opacity that fades in over `fade` beats after `from` and out before `to`. */
export function rangeOpacity(beat: number, [from, to]: [number, number], fade = 0.06): number {
  if (beat < from || beat > to) return 0
  return Math.min(1, (beat - from) / fade, (to - beat) / fade)
}
