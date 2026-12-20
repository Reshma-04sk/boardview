import { describe, expect, it } from 'vitest'
import manifest from '../../../public/models/manifest.json'
import { CATEGORIES, getPart, parts, searchParts } from './index'

describe('component registry', () => {
  it('has unique ids', () => {
    const ids = parts.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('registers every GLB in public/models', () => {
    const used = new Set(parts.flatMap((p) => (p.model.kind === 'glb' ? [p.model.glb] : [])))
    for (const m of manifest) expect(used, `no registry entry for ${m.id}.glb`).toContain(m.id)
  })

  it('points every GLB entry at a real file', () => {
    const files = new Set(manifest.map((m) => m.id))
    for (const p of parts) if (p.model.kind === 'glb') expect(files).toContain(p.model.glb)
  })

  it('only links "pairs well with" to registered parts', () => {
    for (const p of parts)
      for (const id of p.pairsWith) expect(getPart(id), `${p.id} → ${id}`).toBeDefined()
  })

  it('fills every field the inspect view needs', () => {
    for (const p of parts) {
      expect(CATEGORIES).toContain(p.category)
      expect(p.specs.length, p.id).toBeGreaterThan(0)
      expect(p.pinout.flatMap((h) => h.pins).length, p.id).toBeGreaterThan(0)
      expect(p.howItWorks.length, p.id).toBeGreaterThan(40)
      expect(p.circuit.nets.length, p.id).toBeGreaterThan(0)
      for (const h of p.pinout)
        expect(Boolean(h.from) === Boolean(h.to), `${p.id} header ends`).toBe(true)
    }
  })

  it('covers every category', () => {
    for (const c of CATEGORIES)
      expect(
        parts.some((p) => p.category === c),
        c,
      ).toBe(true)
  })

  it('searches names, keywords and specs', () => {
    expect(searchParts('ssd1306').map((p) => p.id)).toContain('oled-128x64')
    expect(searchParts('wifi').map((p) => p.id)).toContain('esp32')
    expect(searchParts('', 'Power').every((p) => p.category === 'Power')).toBe(true)
    expect(searchParts('zzzz')).toHaveLength(0)
  })
})
