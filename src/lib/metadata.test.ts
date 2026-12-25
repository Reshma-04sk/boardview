import { describe, expect, it } from 'vitest'
import { clip } from './metadata'

describe('clip', () => {
  it('leaves short text alone', () => expect(clip('A sensor.')).toBe('A sensor.'))
  it('cuts at a word boundary within the limit', () => {
    expect(clip('one two three four', 12)).toBe('one two…')
    expect(clip('word '.repeat(80)).length).toBeLessThanOrEqual(160)
  })
})
