/**
 * The ten chapters, in scroll order. `beat` matches each section's `data-beat`
 * and the camera stations in `components/stage/path.ts`.
 */
export interface Chapter {
  id: string
  beat: number
  index: string
  title: string
  /** One short line, engineer's voice. */
  line: string
}

export const chapters: Chapter[] = [
  { id: 'boot', beat: 0, index: '01', title: 'Silicon', line: 'Every system starts as a pin.' },
  {
    id: 'brains',
    beat: 1,
    index: '02',
    title: 'The Brains',
    line: 'Two philosophies: run an operating system, or own every clock cycle.',
  },
  {
    id: 'teardown',
    beat: 2,
    index: '03',
    title: 'Teardown',
    line: 'Lift the parts off a Pi Zero, one layer at a time.',
  },
  {
    id: 'senses',
    beat: 3,
    index: '04',
    title: 'Senses',
    line: 'Sound, heat, motion, light and gas, turned into numbers.',
  },
  { id: 'motion', beat: 4, index: '05', title: 'Motion', line: 'Numbers in. Torque out.' },
  {
    id: 'wiring',
    beat: 5,
    index: '06',
    title: 'Wiring',
    line: 'Sensor to breadboard to Uno to Pi. Follow the current.',
  },
  {
    id: 'talk',
    beat: 6,
    index: '07',
    title: 'Talk',
    line: 'Bluetooth, 2.4 GHz, LoRa, RFID, GPS. Then the cloud.',
  },
  {
    id: 'fundamentals',
    beat: 7,
    index: '08',
    title: 'Fundamentals',
    line: 'The six parts every circuit is made of.',
  },
  {
    id: 'projects',
    beat: 8,
    index: '09',
    title: 'Projects',
    line: 'Systems built from everything above.',
  },
  {
    id: 'power-on',
    beat: 9,
    index: '10',
    title: 'Power On',
    line: 'All rails up. The build is live.',
  },
]
