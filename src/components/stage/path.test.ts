import { describe, expect, it } from 'vitest'
import { SHOTS, shotAt } from './path'

describe('camera path', () => {
  it('has ascending keyframes covering all ten chapters', () => {
    for (let i = 1; i < SHOTS.length; i++) expect(SHOTS[i].at).toBeGreaterThan(SHOTS[i - 1].at)
    expect(SHOTS[0].at).toBe(0)
    expect(SHOTS[SHOTS.length - 1].at).toBeGreaterThanOrEqual(9)
  })

  it('keeps a long lens and never puts the camera inside the board', () => {
    for (let b = 0; b <= 9; b += 0.05) {
      const s = shotAt(b)
      expect(s.fov).toBeGreaterThanOrEqual(18)
      expect(s.fov).toBeLessThanOrEqual(40)
      const d = Math.hypot(s.cam[0] - s.look[0], s.cam[1] - s.look[1], s.cam[2] - s.look[2])
      expect(d).toBeGreaterThan(8)
    }
  })
})
