import type { Part } from './types'

export const power: Part[] = [
  {
    id: 'battery-9v',
    name: '9 V Battery (PP3)',
    category: 'Power',
    tagline: 'Portable volts, limited current.',
    model: { kind: 'procedural', builder: 'battery-9v' },
    specs: [
      { label: 'Nominal', value: '9 V' },
      { label: 'Terminals', value: 'Small round = +, large hex = −' },
    ],
    pinout: [
      {
        label: 'Terminals',
        pins: [
          { name: '+', fn: 'Smaller, round' },
          { name: '−', fn: 'Larger, hexagonal' },
        ],
      },
    ],
    howItWorks:
      'Six small cells in series. Convenient, but its capacity is low and its voltage sags under load, so it suits a 555 flasher better than motors or a Wi-Fi board.',
    circuit: {
      title: 'Into a regulator',
      nets: [
        { from: '+', to: '7805 input' },
        { from: '−', to: 'GND' },
      ],
    },
    pairsWith: ['regulator-7805', 'ne555'],
    sources: [],
    keywords: ['battery', 'pp3', 'supply'],
  },
  {
    id: 'regulator-7805',
    name: 'L7805 5 V Regulator',
    category: 'Power',
    tagline: 'Messy volts in. Clean 5 V out.',
    model: { kind: 'procedural', builder: 'regulator-to220' },
    specs: [
      { label: 'Output', value: '5 V, up to 1.5 A' },
      { label: 'Max input', value: '35 V' },
      { label: 'Package', value: 'TO-220' },
      { label: 'Caps', value: '0.33 µF in, 0.1 µF out', unverified: true },
    ],
    pinout: [
      {
        label: 'Facing the label, left to right',
        pins: [
          { name: '1 · IN', fn: 'Unregulated input' },
          { name: '2 · GND', fn: 'Ground, also the tab' },
          { name: '3 · OUT', fn: '5 V output' },
        ],
      },
    ],
    howItWorks:
      'A linear regulator: it burns the difference between input and 5 V as heat. Fine for small loads; at 12 V in and 0.5 A out it dissipates 3.5 W and needs a heatsink.',
    circuit: {
      title: 'Standard 5 V supply',
      nets: [
        { from: 'Battery +', to: 'IN, with 0.33 µF to GND' },
        { from: 'GND', to: 'Battery −' },
        { from: 'OUT', to: '5 V rail, with 0.1 µF to GND' },
      ],
    },
    pairsWith: ['battery-9v', 'ceramic-cap', 'electrolytic-cap'],
    sources: [
      {
        label: 'ST L78 datasheet',
        url: 'https://www.st.com/resource/en/datasheet/l78.pdf',
        verified: true,
      },
    ],
    keywords: ['7805', 'regulator', 'ldo', 'linear', 'supply'],
  },
]
