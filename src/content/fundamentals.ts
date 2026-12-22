/**
 * Chapter 08: the six parts every circuit is made of. Each card has a schematic
 * symbol (SVG path in a 120 × 60 box), the one law that governs it, and a line.
 * Datasheet figures (555 timing, 7805 limits) are the verified ones from the registry.
 */
export interface Fundamental {
  /** Registry id, when the part has an inspect page. */
  id: string | null
  name: string
  designator: string
  /** Stroked SVG path data, viewBox 0 0 120 60. */
  symbol: string
  /** Optional text drawn inside the symbol. */
  mark?: string
  law: string
  line: string
}

export const FUNDAMENTALS: Fundamental[] = [
  {
    id: 'resistor',
    name: 'Resistor',
    designator: 'R',
    symbol: 'M0 30H30L35 18L45 42L55 18L65 42L75 18L85 42L90 30H120',
    law: 'V = I · R',
    line: 'Sets the current. Every LED needs one in series.',
  },
  {
    id: 'ceramic-cap',
    name: 'Capacitor',
    designator: 'C',
    symbol: 'M0 30H54M54 10V50M66 10V50M66 30H120',
    law: 'τ = R · C',
    line: 'Stores charge. Passes change, blocks DC.',
  },
  {
    id: 'bc547',
    name: 'Transistor',
    designator: 'Q',
    symbol:
      'M20 30H48M48 14V46M48 24L72 10V0M48 36L72 50V60M64 41L72 50L61 49M82 30A22 22 0 1 1 38 30A22 22 0 1 1 82 30',
    law: 'I꜀ = β · Iʙ',
    line: 'A small base current switches a large one. Drives the motors a pin cannot.',
  },
  {
    id: 'ne555',
    name: '555 timer',
    designator: 'U',
    symbol: 'M36 8H84V52H36ZM14 18H36M14 42H36M84 18H106M84 42H106',
    mark: '555',
    law: 'T = 0.693 (Rᴀ + 2Rʙ) C',
    line: 'Two resistors and a capacitor make it oscillate. Blinkers, tones, PWM.',
  },
  {
    id: null,
    name: 'Op-amp',
    designator: 'U',
    symbol: 'M40 6V54L88 30ZM14 18H40M14 42H40M88 30H112M45 18H53M45 42H53M49 38V46',
    law: 'Vₒᵤₜ = −(R꜀ / Rᵢₙ) · Vᵢₙ',
    line: 'Enormous gain, tamed by feedback. Amplifiers, filters, comparators.',
  },
  {
    id: 'regulator-7805',
    name: '7805 regulator',
    designator: 'U',
    symbol: 'M38 14H82V42H38ZM0 24H38M82 24H120M60 42V60',
    mark: '7805',
    law: 'P = (Vᵢₙ − 5 V) · I',
    line: 'Fixed 5 V out, up to 1.5 A. The difference leaves as heat.',
  },
]
