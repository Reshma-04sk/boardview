import type { Part } from './types'

export const passives: Part[] = [
  {
    id: 'resistor',
    name: 'Resistor',
    category: 'Passives',
    tagline: 'V = I × R. The first rule.',
    model: { kind: 'procedural', builder: 'resistor' },
    specs: [
      { label: 'Shown', value: '220 Ω, 5 % (red red brown gold)' },
      { label: 'Polarity', value: 'None' },
    ],
    pinout: [
      {
        label: 'Leads',
        pins: [
          { name: 'Lead 1', fn: 'Either way round' },
          { name: 'Lead 2', fn: 'Either way round' },
        ],
      },
    ],
    howItWorks:
      'Limits current and divides voltage. Read the bands: two digits, a multiplier, a tolerance; red-red-brown is 22 × 10 = 220 Ω. Check its power rating: P = I²R turns excess current into heat.',
    circuit: {
      title: 'LED current limit',
      nets: [{ from: 'GPIO (5 V)', to: '220 Ω → LED anode', note: '(5 − 2) V ÷ 220 Ω ≈ 14 mA' }],
    },
    pairsWith: ['led', 'ldr', 'bc547'],
    sources: [],
    keywords: ['ohm', 'colour code', 'divider'],
  },
  {
    id: 'ceramic-cap',
    name: 'Ceramic Capacitor',
    category: 'Passives',
    tagline: '100 nF next to every chip.',
    model: { kind: 'procedural', builder: 'ceramic-cap' },
    specs: [
      { label: 'Shown', value: '"104" = 10 × 10⁴ pF = 100 nF' },
      { label: 'Polarity', value: 'None' },
    ],
    pinout: [
      {
        label: 'Leads',
        pins: [
          { name: 'Lead 1', fn: 'Either way round' },
          { name: 'Lead 2', fn: 'Either way round' },
        ],
      },
    ],
    howItWorks:
      'Stores a little charge right at a chip’s supply pins and releases it during fast current spikes, so the rest of the circuit never sees the dip. This is decoupling.',
    circuit: {
      title: 'Decouple a 555',
      nets: [
        {
          from: '100 nF',
          to: 'Between VCC (pin 8) and GND (pin 1)',
          note: 'as close to the pins as possible',
        },
      ],
    },
    pairsWith: ['ne555', 'regulator-7805'],
    sources: [],
    keywords: ['capacitor', 'decoupling', 'bypass', '104'],
  },
  {
    id: 'electrolytic-cap',
    name: 'Electrolytic Capacitor',
    category: 'Passives',
    tagline: 'Big capacitance. Mind the stripe.',
    model: { kind: 'procedural', builder: 'electrolytic-cap' },
    specs: [
      { label: 'Polarity', value: 'Polarised: stripe marks −' },
      { label: 'Leads', value: 'Long leg is +' },
    ],
    pinout: [
      {
        label: 'Leads',
        pins: [
          { name: '+', fn: 'Longer leg' },
          { name: '−', fn: 'Stripe side' },
        ],
      },
    ],
    howItWorks:
      'A thin oxide layer on aluminium foil gives large capacitance in a small can, which makes it the bulk reservoir on a supply rail. Reversed or over-voltaged, it fails, sometimes loudly.',
    circuit: {
      title: 'Smooth a supply rail',
      nets: [
        { from: '+', to: '5 V rail' },
        { from: '−', to: 'GND' },
      ],
    },
    pairsWith: ['regulator-7805', 'ne555'],
    sources: [],
    keywords: ['capacitor', 'polarised', 'bulk', 'filter'],
  },
  {
    id: 'led',
    name: 'LED (5 mm)',
    category: 'Passives',
    tagline: 'Hello, world, in photons.',
    model: { kind: 'procedural', builder: 'led' },
    specs: [
      { label: 'Polarity', value: 'Anode = long leg, flat edge = cathode' },
      { label: 'Needs', value: 'A series resistor, always' },
    ],
    pinout: [
      {
        label: 'Leads',
        pins: [
          { name: 'Anode (+)', fn: 'Long leg' },
          { name: 'Cathode (−)', fn: 'Short leg, flat side' },
        ],
      },
    ],
    howItWorks:
      'A diode whose junction emits light when current flows forward. Its voltage stays nearly fixed while current rises steeply, so without a resistor it draws as much as the pin allows and burns out.',
    circuit: {
      title: 'LED on D13',
      nets: [
        { from: 'D13', to: '220 Ω resistor' },
        { from: '220 Ω resistor', to: 'Anode' },
        { from: 'Cathode', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Fade with PWM',
      code: `void setup() { pinMode(9, OUTPUT); }

void loop() {
  for (int b = 0; b < 256; b++) { analogWrite(9, b); delay(4); }
  for (int b = 255; b >= 0; b--) { analogWrite(9, b); delay(4); }
}`,
    },
    pairsWith: ['resistor', 'ne555', 'arduino-uno'],
    sources: [],
    keywords: ['light', 'diode', 'indicator'],
  },
  {
    id: 'bc547',
    name: 'BC547 NPN Transistor',
    category: 'Passives',
    tagline: 'A small current switches a bigger one.',
    model: { kind: 'procedural', builder: 'bjt-to92' },
    specs: [
      { label: 'Type', value: 'NPN, TO-92' },
      { label: 'V_CEO', value: '45 V', unverified: true },
      { label: 'I_C max', value: '100 mA', unverified: true },
    ],
    pinout: [
      {
        label: 'Flat face toward you, left to right',
        pins: [
          { name: 'C', fn: 'Collector' },
          { name: 'B', fn: 'Base' },
          { name: 'E', fn: 'Emitter' },
        ],
      },
    ],
    howItWorks:
      'Current into the base lets a much larger current flow from collector to emitter. Driven hard (saturated) it becomes a switch: the standard way to drive relays, motors and LED strips from a GPIO pin.',
    circuit: {
      title: 'Low-side switch',
      nets: [
        { from: 'GPIO', to: '1 kΩ → B' },
        { from: 'E', to: 'GND' },
        { from: 'C', to: 'Load −' },
        { from: 'Load +', to: 'Supply +' },
      ],
    },
    pairsWith: ['dc-motor', 'relay-module', 'resistor'],
    sources: [
      {
        label: 'onsemi BC547 datasheet (not yet re-checked)',
        url: 'https://www.onsemi.com/pdf/datasheet/bc547-d.pdf',
        verified: false,
      },
    ],
    keywords: ['transistor', 'npn', 'bjt', 'switch'],
  },
  {
    id: 'ne555',
    name: 'NE555 Timer',
    category: 'Passives',
    tagline: 'Fifty years old. Still blinking.',
    model: { kind: 'procedural', builder: 'dip8' },
    specs: [
      { label: 'Supply', value: '4.5–16 V (NE555)' },
      { label: 'Astable period', value: 'T ≈ 0.693 (Rᴀ + 2Rʙ) C' },
      { label: 'Package', value: 'DIP-8' },
    ],
    pinout: [
      {
        label: 'Left side, pins 1–4',
        pins: [
          { name: '1 · GND', fn: 'Ground' },
          { name: '2 · TRIG', fn: 'Starts a cycle below ⅓ VCC' },
          { name: '3 · OUT', fn: 'Output' },
          { name: '4 · RESET', fn: 'Active low' },
        ],
      },
      {
        label: 'Right side, pins 8–5',
        pins: [
          { name: '8 · VCC', fn: 'Supply' },
          { name: '7 · DISCH', fn: 'Discharges the timing cap' },
          { name: '6 · THRES', fn: 'Ends a cycle above ⅔ VCC' },
          { name: '5 · CONT', fn: 'Control voltage' },
        ],
      },
    ],
    howItWorks:
      'Two comparators watch a timing capacitor charge through resistors: at ⅔ VCC the output flips low and the cap discharges, at ⅓ VCC it flips high again. That loop is an oscillator whose rate is set only by R and C.',
    circuit: {
      title: 'Astable LED flasher (~1 Hz)',
      nets: [
        { from: 'Pin 8, pin 4', to: 'VCC' },
        { from: 'Rᴀ 10 kΩ', to: 'VCC → pin 7' },
        { from: 'Rʙ 68 kΩ', to: 'Pin 7 → pins 6 & 2' },
        { from: 'C 10 µF', to: 'Pins 6 & 2 → GND' },
        { from: 'Pin 3', to: '220 Ω → LED → GND' },
        { from: 'Pin 5', to: '10 nF → GND' },
      ],
    },
    pairsWith: ['led', 'resistor', 'electrolytic-cap', 'ceramic-cap', 'battery-9v'],
    sources: [
      {
        label: 'TI NE555 datasheet (SLFS022K)',
        url: 'https://www.ti.com/lit/ds/symlink/ne555.pdf',
        verified: true,
      },
    ],
    keywords: ['555', 'timer', 'oscillator', 'astable', 'ic'],
  },
  {
    id: 'potentiometer',
    name: 'Potentiometer (10 kΩ)',
    category: 'Passives',
    tagline: 'A knob that outputs a voltage.',
    model: { kind: 'procedural', builder: 'potentiometer' },
    specs: [
      { label: 'Shown', value: '10 kΩ linear' },
      { label: 'Terminals', value: 'End, wiper, end' },
    ],
    pinout: [
      {
        label: 'Legs',
        pins: [
          { name: 'End 1', fn: 'To VCC' },
          { name: 'Wiper', fn: 'Variable output' },
          { name: 'End 2', fn: 'To GND' },
        ],
      },
    ],
    howItWorks:
      'A resistive track with a sliding contact. With the ends across the supply, the wiper is an adjustable voltage divider: the cleanest way to give a microcontroller a human input.',
    circuit: {
      title: 'Knob on A0',
      nets: [
        { from: 'End 1', to: '5V' },
        { from: 'Wiper', to: 'A0' },
        { from: 'End 2', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Knob controls a servo',
      code: `#include <Servo.h>
Servo s;

void setup() { s.attach(9); }

void loop() {
  s.write(map(analogRead(A0), 0, 1023, 0, 180));
  delay(15);
}`,
    },
    pairsWith: ['servo-sg90', 'lcd-16x2', 'arduino-nano'],
    sources: [],
    keywords: ['pot', 'knob', 'divider', 'trimmer'],
  },
  {
    id: 'tactile-button',
    name: 'Tactile Push Button',
    category: 'Passives',
    tagline: 'One bit of human input.',
    model: { kind: 'procedural', builder: 'tactile-button' },
    specs: [
      { label: 'Shown', value: '6 × 6 mm, 4 legs' },
      { label: 'Wiring', value: 'Legs in pairs are joined' },
    ],
    pinout: [
      {
        label: 'Legs',
        pins: [
          { name: '1 ↔ 2', fn: 'Always connected' },
          { name: '3 ↔ 4', fn: 'Always connected' },
          { name: '1/2 ↔ 3/4', fn: 'Connected while pressed' },
        ],
      },
    ],
    howItWorks:
      'Pressing closes a contact between the two pairs of legs. Use the internal pull-up so the pin reads HIGH at rest and LOW when pressed, and debounce in software: contacts bounce for a few milliseconds.',
    circuit: {
      title: 'Button with internal pull-up',
      nets: [
        { from: 'Leg 1', to: 'D2' },
        { from: 'Leg 3', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Read a button',
      code: `void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(2) == LOW;
  digitalWrite(LED_BUILTIN, pressed);
}`,
    },
    pairsWith: ['arduino-uno', 'led', 'resistor'],
    sources: [],
    keywords: ['switch', 'button', 'input', 'debounce'],
  },
]
