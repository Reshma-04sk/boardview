import { describe, expect, it } from 'vitest'
import { activeRadio, currentOn, ledLit, wireDrawn } from './signals'

describe('story signals, chapters 06–10', () => {
  it('lays the wires down in order, inside chapter 06’s pinned window (5 → 5.67)', () => {
    const n = 5
    for (let i = 0; i < n; i++) {
      expect(wireDrawn(5, i)).toBe(0)
      expect(wireDrawn(5.6, i)).toBe(1)
      if (i > 0) expect(wireDrawn(5.1, i)).toBeLessThanOrEqual(wireDrawn(5.1, i - 1))
    }
    expect(currentOn(5.3, n)).toBe(false)
    expect(currentOn(5.6, n)).toBe(true)
  })

  it('keys the radios up one at a time, all live before chapter 07 unpins (6.67)', () => {
    expect(activeRadio(5.9, 5)).toBe(-1)
    expect(activeRadio(6.05, 5)).toBe(0)
    let last = -1
    for (let b = 6.04; b < 6.67; b += 0.01) {
      const a = activeRadio(b, 5)
      expect(a).toBeGreaterThanOrEqual(last)
      last = a
    }
    expect(last).toBe(4)
  })

  it('lights every LED before the outro is two-thirds through', () => {
    for (let i = 0; i < 8; i++) {
      expect(ledLit(0, i, 8)).toBe(0)
      expect(ledLit(0.66, i, 8)).toBe(1)
    }
  })
})
