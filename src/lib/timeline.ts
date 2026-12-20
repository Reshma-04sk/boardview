/**
 * Scroll beats and keyframes (ported from boardview).
 *
 * Each chapter <section> carries `data-beat`. When the top of chapter i reaches
 * the top of the viewport the beat is exactly i; between chapter tops it moves
 * linearly. The WebGL stage never reads scroll positions, only the beat, so the
 * whole camera choreography lives in keyframe tables and is unit-testable.
 */

export type Vec3 = [number, number, number]

export interface Keyframe<T> {
  at: number
  value: T
}

/** Smoothstep easing: zero velocity at both ends of every segment. */
export function smoothstep(t: number): number {
  const x = clamp01(t)
  return x * x * (3 - 2 * x)
}

/** Quartic in-out, the brief's easing for camera and scene moves. */
export function quartInOut(t: number): number {
  const x = clamp01(t)
  return x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2
}

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
]

/**
 * Value at a fractional beat, eased between neighbouring keyframes.
 * `mix` blends two values; it is called with an already-eased t.
 */
export function sample<T>(
  beat: number,
  keys: Keyframe<T>[],
  mix: (a: T, b: T, t: number) => T,
  ease: (t: number) => number = quartInOut,
): T {
  if (keys.length === 0) throw new Error('sample needs at least one keyframe')
  if (beat <= keys[0].at) return keys[0].value
  const last = keys[keys.length - 1]
  if (beat >= last.at) return last.value
  let i = 0
  while (i < keys.length - 2 && beat > keys[i + 1].at) i++
  const a = keys[i]
  const b = keys[i + 1]
  return mix(a.value, b.value, ease((beat - a.at) / (b.at - a.at)))
}

/**
 * Map a scroll position to a beat. `stops[i]` is the scroll position where
 * chapter i reaches the top of the viewport (clamped by the caller to the max scroll).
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

/** Frame-rate independent exponential smoothing (same curve as THREE.MathUtils.damp). */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return lerp(current, target, 1 - Math.exp(-lambda * dt))
}

/** 0 before `from`, 1 after `to`, linear in between. Stations use it for local timelines. */
export function progressIn(beat: number, from: number, to: number): number {
  return to > from ? clamp01((beat - from) / (to - from)) : beat >= to ? 1 : 0
}

/** Opacity that fades in over `fade` beats after `from` and out before `to`. */
export function rangeOpacity(beat: number, [from, to]: [number, number], fade = 0.06): number {
  if (beat < from || beat > to) return 0
  return Math.min(1, (beat - from) / fade, (to - beat) / fade)
}
