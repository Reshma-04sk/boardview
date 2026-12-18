export type Vec3 = [number, number, number]

/** Clamp a number into [0, 1]. */
export function clamp01(t: number): number {
  if (Number.isNaN(t)) return 0
  return Math.min(1, Math.max(0, t))
}

/** Smoothstep easing: slow at both ends, so the explode motion eases in and out. */
export function easeInOut(t: number): number {
  const c = clamp01(t)
  return c * c * (3 - 2 * c)
}

/**
 * Position of a part at explode progress t (0 = assembled, 1 = fully exploded).
 * Linear in t, so the caller can apply easing or lerp toward the target over frames.
 */
export function explodedPosition(base: Vec3, offset: Vec3, t: number): Vec3 {
  const k = clamp01(t)
  return [base[0] + offset[0] * k, base[1] + offset[1] * k, base[2] + offset[2] * k]
}

/** Move `current` a fraction of the way toward `target`. `rate` is per second; dt in seconds. */
export function approach(current: number, target: number, rate: number, dt: number): number {
  const step = 1 - Math.exp(-rate * dt)
  return current + (target - current) * step
}
