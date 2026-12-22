/**
 * Chapter 06: the one circuit the visitor watches get wired. It matches the
 * HC-SR04 entry in the registry (VCC → 5V, Trig → D9, Echo → D10, GND → GND),
 * then a USB cable carries the readings from the Uno to the Pi Zero as serial.
 * The order here is the order the wires are laid down.
 */
export interface Wire {
  id: string
  /** Pin on the sensor or board where the wire starts. */
  from: string
  /** Pin where it lands. */
  to: string
  /** What travels on it, in a few words. */
  carries: string
  /** Wire colour: tints of the palette, by net. */
  colour: string
  /** Particles flow from→to (true) or to→from (false), following the signal. */
  forward: boolean
}

export const WIRES: Wire[] = [
  {
    id: 'vcc',
    from: 'HC-SR04 VCC',
    to: 'Uno 5V',
    carries: '5 V supply, 15 mA',
    colour: '#e0874b',
    forward: false,
  },
  {
    id: 'trig',
    from: 'HC-SR04 Trig',
    to: 'Uno D9',
    carries: '10 µs trigger pulse',
    colour: '#3f9e72',
    forward: false,
  },
  {
    id: 'echo',
    from: 'HC-SR04 Echo',
    to: 'Uno D10',
    carries: 'Echo high for the round trip',
    colour: '#e7e4da',
    forward: true,
  },
  {
    id: 'gnd',
    from: 'HC-SR04 GND',
    to: 'Uno GND',
    carries: 'Return path',
    colour: '#5b625e',
    forward: true,
  },
  {
    id: 'usb',
    from: 'Uno USB-B',
    to: 'Pi Zero micro USB (OTG)',
    carries: 'Serial at 9600 baud; the Pi, as USB host, powers the Uno',
    colour: '#2a2f2c',
    forward: true,
  },
]
