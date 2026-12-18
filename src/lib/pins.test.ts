import { describe, expect, it } from 'vitest'
import { getComponent } from '../data/loader'
import { findPin, formatVoltageRange } from './pins'

const ds18b20 = getComponent('ds18b20')!

describe('findPin', () => {
  it('finds a pin by number', () => {
    expect(findPin(ds18b20, 2)?.name).toBe('DQ')
  })

  it('finds a pin by name, ignoring case and spaces', () => {
    expect(findPin(ds18b20, ' vdd ')?.number).toBe(3)
  })

  it('returns undefined for an unknown pin', () => {
    expect(findPin(ds18b20, 99)).toBeUndefined()
    expect(findPin(ds18b20, 'MISO')).toBeUndefined()
  })
})

describe('formatVoltageRange', () => {
  it('formats a full range', () => {
    expect(formatVoltageRange(findPin(ds18b20, 3)!)).toBe('3 V to 5.5 V')
  })

  it('says not verified when both ends are null', () => {
    expect(formatVoltageRange(findPin(ds18b20, 2)!)).toBe('Not verified')
  })

  it('shows a one-sided value when only one end is known', () => {
    const uno = getComponent('arduino-uno')!
    const vin = findPin(uno, 'VIN')!
    expect(formatVoltageRange({ ...vin, voltageMax: null })).toBe('Min 7 V (max not verified)')
  })
})
