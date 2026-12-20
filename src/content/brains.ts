/**
 * Chapter 02 comparison rows. Values mirror the registry specs; a trailing †
 * marks a value not yet checked against datasheet text (see the registry).
 */
export interface BrainRow {
  id: string
  name: string
  kind: 'MPU' | 'MCU'
  values: Record<'clock' | 'cores' | 'memory' | 'logic' | 'radio' | 'runs', string>
}

export const BRAIN_FIELDS = [
  { key: 'clock', label: 'Clock' },
  { key: 'cores', label: 'Cores' },
  { key: 'memory', label: 'Memory' },
  { key: 'logic', label: 'Logic' },
  { key: 'radio', label: 'Radio' },
  { key: 'runs', label: 'Runs' },
] as const

export const BRAINS: BrainRow[] = [
  {
    id: 'pi-zero',
    name: 'Raspberry Pi Zero',
    kind: 'MPU',
    values: {
      clock: '1 GHz',
      cores: '1',
      memory: '512 MB RAM',
      logic: '3.3 V†',
      radio: 'None',
      runs: 'Linux',
    },
  },
  {
    id: 'arduino-uno',
    name: 'Arduino Uno R3',
    kind: 'MCU',
    values: {
      clock: '16 MHz',
      cores: '1',
      memory: '2 KB SRAM†',
      logic: '5 V†',
      radio: 'None',
      runs: 'Bare metal',
    },
  },
  {
    id: 'arduino-nano',
    name: 'Arduino Nano',
    kind: 'MCU',
    values: {
      clock: '16 MHz†',
      cores: '1',
      memory: '2 KB SRAM†',
      logic: '5 V†',
      radio: 'None',
      runs: 'Bare metal',
    },
  },
  {
    id: 'esp32',
    name: 'ESP32 DevKit',
    kind: 'MCU',
    values: {
      clock: '240 MHz',
      cores: '2',
      memory: '520 KB SRAM',
      logic: '3.3 V',
      radio: 'Wi-Fi + BT',
      runs: 'FreeRTOS',
    },
  },
]

/**
 * Which board faces the camera at a given beat. Chapter 02 is a 400vh sticky
 * section, so it is pinned for beats 1 → 1.75; the four boards share that window.
 */
export function activeBrain(beat: number): number {
  const t = Math.min(0.999, Math.max(0, (beat - 1) / 0.72))
  return Math.floor(t * BRAINS.length)
}
