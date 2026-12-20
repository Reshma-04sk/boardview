import { describe, expect, it } from 'vitest'
import {
  beatFromScroll,
  damp,
  lerp,
  progressIn,
  quartInOut,
  rangeOpacity,
  sample,
  smoothstep,
} from './timeline'
import type { Keyframe } from './timeline'

const keys: Keyframe<number>[] = [
  { at: 0, value: 0 },
  { at: 1, value: 10 },
  { at: 3, value: 30 },
]

describe('sample', () => {
  it('holds the first and last keyframes outside the range', () => {
    expect(sample(-1, keys, lerp)).toBe(0)
    expect(sample(9, keys, lerp)).toBe(30)
  })

  it('hits keyframes exactly and eases between them', () => {
    expect(sample(1, keys, lerp)).toBeCloseTo(10)
    expect(sample(0.5, keys, lerp)).toBeCloseTo(5)
    expect(sample(0.25, keys, lerp, smoothstep)).toBeCloseTo(10 * smoothstep(0.25))
    expect(sample(2, keys, lerp)).toBeCloseTo(20)
  })

  it('throws on an empty table', () => {
    expect(() => sample(0, [], lerp)).toThrow()
  })
})

describe('easing', () => {
  it('quartInOut is symmetric and clamped', () => {
    expect(quartInOut(0)).toBe(0)
    expect(quartInOut(1)).toBe(1)
    expect(quartInOut(0.5)).toBeCloseTo(0.5)
    expect(quartInOut(0.25) + quartInOut(0.75)).toBeCloseTo(1)
    expect(quartInOut(2)).toBe(1)
  })
})

describe('beatFromScroll', () => {
  const stops = [0, 1000, 5000, 6000]

  it('maps chapter tops to whole beats and interpolates between', () => {
    expect(beatFromScroll(0, stops)).toBe(0)
    expect(beatFromScroll(1000, stops)).toBe(1)
    expect(beatFromScroll(3000, stops)).toBeCloseTo(1.5)
    expect(beatFromScroll(6000, stops)).toBe(3)
  })

  it('clamps and handles empty or zero-length chapters', () => {
    expect(beatFromScroll(-50, stops)).toBe(0)
    expect(beatFromScroll(99999, stops)).toBe(3)
    expect(beatFromScroll(10, [])).toBe(0)
    expect(beatFromScroll(100, [0, 100, 100, 200])).toBe(2)
  })
})

describe('local timelines', () => {
  it('progressIn clamps to 0..1', () => {
    expect(progressIn(0.5, 1, 2)).toBe(0)
    expect(progressIn(1.5, 1, 2)).toBeCloseTo(0.5)
    expect(progressIn(3, 1, 2)).toBe(1)
    expect(progressIn(1, 1, 1)).toBe(1)
  })

  it('rangeOpacity fades at both edges', () => {
    expect(rangeOpacity(0.5, [1, 2])).toBe(0)
    expect(rangeOpacity(1.5, [1, 2])).toBe(1)
    expect(rangeOpacity(1.03, [1, 2])).toBeCloseTo(0.5)
  })

  it('damp approaches without overshoot', () => {
    const v = damp(0, 10, 5, 1 / 60)
    expect(v).toBeGreaterThan(0)
    expect(v).toBeLessThan(10)
    expect(damp(0, 10, 5, 100)).toBeCloseTo(10)
  })
})
