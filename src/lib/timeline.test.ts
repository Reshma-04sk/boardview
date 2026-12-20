import { describe, expect, it } from 'vitest'
import { BEAT, KEYFRAMES, beatFromScroll, damp, poseAt, rangeOpacity, smoothstep } from './timeline'
import type { Keyframe, Pose } from './timeline'

const pose = (x: number, explode: number): Pose => ({
  cam: [x, 0, 0],
  look: [0, 0, 0],
  rot: [0, 0, 0],
  offset: [0, 0, 0],
  explode,
  rim: 1,
})

const keys: Keyframe[] = [
  { at: 0, pose: pose(0, 0) },
  { at: 1, pose: pose(10, 1) },
  { at: 3, pose: pose(30, 0) },
]

describe('poseAt', () => {
  it('holds the first and last keyframes outside the range', () => {
    expect(poseAt(-1, keys).cam[0]).toBe(0)
    expect(poseAt(9, keys).cam[0]).toBe(30)
  })

  it('returns keyframes exactly on their beat', () => {
    expect(poseAt(1, keys).cam[0]).toBeCloseTo(10)
    expect(poseAt(1, keys).explode).toBeCloseTo(1)
  })

  it('eases between keyframes with smoothstep', () => {
    expect(poseAt(0.5, keys).cam[0]).toBeCloseTo(5)
    expect(poseAt(0.25, keys).cam[0]).toBeCloseTo(10 * smoothstep(0.25))
    expect(poseAt(2, keys).cam[0]).toBeCloseTo(20)
  })

  it('has story keyframes in ascending order, covering every section', () => {
    for (let i = 1; i < KEYFRAMES.length; i++) {
      expect(KEYFRAMES[i].at).toBeGreaterThan(KEYFRAMES[i - 1].at)
    }
    expect(KEYFRAMES[0].at).toBe(BEAT.hero)
    expect(KEYFRAMES[KEYFRAMES.length - 1].at).toBe(BEAT.outro)
  })

  it('keeps explode between 0 and 1 and is fully exploded during the teardown', () => {
    for (let b = 0; b <= BEAT.outro; b += 0.01) {
      const e = poseAt(b).explode
      expect(e).toBeGreaterThanOrEqual(0)
      expect(e).toBeLessThanOrEqual(1)
    }
    expect(poseAt(2.8).explode).toBeCloseTo(1)
    expect(poseAt(BEAT.outro).explode).toBe(0)
  })
})

describe('beatFromScroll', () => {
  const stops = [0, 1000, 5000, 6000]

  it('maps section tops to whole beats', () => {
    expect(beatFromScroll(0, stops)).toBe(0)
    expect(beatFromScroll(1000, stops)).toBe(1)
    expect(beatFromScroll(5000, stops)).toBe(2)
    expect(beatFromScroll(6000, stops)).toBe(3)
  })

  it('interpolates linearly inside a section', () => {
    expect(beatFromScroll(500, stops)).toBeCloseTo(0.5)
    expect(beatFromScroll(3000, stops)).toBeCloseTo(1.5)
  })

  it('clamps outside the page and handles empty or zero-length sections', () => {
    expect(beatFromScroll(-50, stops)).toBe(0)
    expect(beatFromScroll(99999, stops)).toBe(3)
    expect(beatFromScroll(10, [])).toBe(0)
    expect(beatFromScroll(100, [0, 100, 100, 200])).toBe(2)
  })
})

describe('damp and rangeOpacity', () => {
  it('moves toward the target without overshooting', () => {
    const v = damp(0, 10, 5, 1 / 60)
    expect(v).toBeGreaterThan(0)
    expect(v).toBeLessThan(10)
    expect(damp(0, 10, 5, 100)).toBeCloseTo(10)
  })

  it('fades in and out at the edges of a range', () => {
    expect(rangeOpacity(0.5, [1, 2])).toBe(0)
    expect(rangeOpacity(1.5, [1, 2])).toBe(1)
    expect(rangeOpacity(1.03, [1, 2])).toBeCloseTo(0.5)
    expect(rangeOpacity(1.97, [1, 2])).toBeCloseTo(0.5)
  })
})
