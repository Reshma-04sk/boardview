import type { ComponentData, Pin } from '../data/types'

/**
 * Find a pin by its number or name. Name matching ignores case.
 * Returns undefined when nothing matches, so callers can show a "not listed" message.
 */
export function findPin(component: ComponentData, key: number | string): Pin | undefined {
  if (typeof key === 'number') {
    return component.pins.find((p) => p.number === key)
  }
  const wanted = key.trim().toLowerCase()
  return component.pins.find((p) => p.name.toLowerCase() === wanted)
}

/** Format a voltage range for display, or "Not verified" when either end is null. */
export function formatVoltageRange(pin: Pin): string {
  if (pin.voltageMin === null && pin.voltageMax === null) return 'Not verified'
  if (pin.voltageMin !== null && pin.voltageMax !== null) {
    if (pin.voltageMin === pin.voltageMax) return `${pin.voltageMin} V`
    return `${pin.voltageMin} V to ${pin.voltageMax} V`
  }
  if (pin.voltageMin !== null) return `Min ${pin.voltageMin} V (max not verified)`
  return `Max ${pin.voltageMax} V (min not verified)`
}
