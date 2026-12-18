import { describe, expect, it } from 'vitest'
import { approach, clamp01, easeInOut, explodedPosition } from './explode'

describe('explodedPosition', () => {
  it('returns the rest position at t = 0', () => {
    expect(explodedPosition([1, 2, 3], [0, 0, 5], 0)).toEqual([1, 2, 3])
  })

  it('returns base plus offset at t = 1', () => {
    expect(explodedPosition([1, 2, 3], [0, 0, 5], 1)).toEqual([1, 2, 8])
  })

  it('scales linearly at t = 0.5', () => {
    expect(explodedPosition([0, 0, 0], [2, -4, 6], 0.5)).toEqual([1, -2, 3])
  })

  it('clamps t outside [0, 1]', () => {
    expect(explodedPosition([0, 0, 0], [0, 0, 10], 3)).toEqual([0, 0, 10])
    expect(explodedPosition([0, 0, 0], [0, 0, 10], -1)).toEqual([0, 0, 0])
  })

  it('moves a part back when the offset is negative', () => {
    expect(explodedPosition([0, 0, 1], [0, 0, -0.8], 1)[2]).toBeCloseTo(0.2)
  })
})

describe('clamp01 and easeInOut', () => {
  it('clamps values into [0, 1]', () => {
    expect(clamp01(-0.2)).toBe(0)
    expect(clamp01(1.7)).toBe(1)
    expect(clamp01(NaN)).toBe(0)
  })

  it('eases from 0 to 1 with the midpoint at 0.5', () => {
    expect(easeInOut(0)).toBe(0)
    expect(easeInOut(0.5)).toBe(0.5)
    expect(easeInOut(1)).toBe(1)
    expect(easeInOut(0.25)).toBeLessThan(0.25)
  })
})

describe('approach', () => {
  it('moves toward the target without overshooting', () => {
    const next = approach(0, 1, 6, 1 / 60)
    expect(next).toBeGreaterThan(0)
    expect(next).toBeLessThan(1)
  })

  it('converges after enough time', () => {
    let v = 0
    for (let i = 0; i < 600; i++) v = approach(v, 1, 6, 1 / 60)
    expect(v).toBeCloseTo(1, 3)
  })
})
