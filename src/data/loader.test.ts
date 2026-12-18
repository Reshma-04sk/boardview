import { describe, expect, it } from 'vitest'
import { components, getComponent, loadComponents, parseComponent, parseProjects } from './loader'

const valid = {
  id: 'test-part',
  name: 'Test part',
  category: 'Sensor',
  summary: 'A part used in tests.',
  model: '/models/test-part.glb',
  placeholder: true,
  staticImage: '/images/test-part.svg',
  parts: [{ name: 'body', position: [0, 0, 0], explodedOffset: [0, 0, 1] }],
  pins: [
    {
      number: 1,
      name: 'VDD',
      function: 'Supply',
      voltageMin: 3,
      voltageMax: 5,
      source: 'https://example.com/ds.pdf',
      anchor: [0, 0, 0],
    },
  ],
  sourceUrl: 'https://example.com/ds.pdf',
}

describe('parseComponent', () => {
  it('accepts a valid component', () => {
    expect(parseComponent(valid).id).toBe('test-part')
  })

  it('rejects a missing name with the field path', () => {
    const bad = { ...valid, name: undefined }
    expect(() => parseComponent(bad)).toThrow(/component "test-part"\.name/)
  })

  it('rejects a voltage range where min is above max', () => {
    const bad = { ...valid, pins: [{ ...valid.pins[0], voltageMin: 6, voltageMax: 5 }] }
    expect(() => parseComponent(bad)).toThrow(/voltageMin is greater than voltageMax/)
  })

  it('rejects duplicate part names', () => {
    const bad = { ...valid, parts: [valid.parts[0], valid.parts[0]] }
    expect(() => parseComponent(bad)).toThrow(/duplicate part name "body"/)
  })

  it('accepts null for unverified pin values', () => {
    const ok = {
      ...valid,
      pins: [{ ...valid.pins[0], voltageMin: null, voltageMax: null, source: null, anchor: null }],
    }
    expect(parseComponent(ok).pins[0].voltageMin).toBeNull()
  })
})

describe('loadComponents', () => {
  it('rejects duplicate ids across files', () => {
    expect(() => loadComponents({ 'a.json': valid, 'b.json': valid })).toThrow(/duplicate id/)
  })

  it('sorts components by id', () => {
    const list = loadComponents({
      'z.json': { ...valid, id: 'zeta' },
      'a.json': { ...valid, id: 'alpha' },
    })
    expect(list.map((c) => c.id)).toEqual(['alpha', 'zeta'])
  })
})

describe('bundled data', () => {
  it('loads the six starting components', () => {
    expect(components.map((c) => c.id)).toEqual([
      'arduino-uno',
      'ds18b20',
      'esp32-devkit',
      'led-photodiode',
      'mpu6050',
      'rc-set',
    ])
  })

  it('finds a component by id', () => {
    expect(getComponent('ds18b20')?.name).toBe('DS18B20 Digital Thermometer')
    expect(getComponent('nope')).toBeUndefined()
  })
})

describe('parseProjects', () => {
  it('accepts an empty list', () => {
    expect(parseProjects([])).toEqual([])
  })

  it('rejects non-array input', () => {
    expect(() => parseProjects({})).toThrow(/expected an array/)
  })
})
