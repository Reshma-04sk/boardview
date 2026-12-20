import type { Part } from './types'

export const actuators: Part[] = [
  {
    id: 'servo-sg90',
    name: 'SG90 Micro Servo',
    category: 'Actuators',
    tagline: 'Pulse width in, angle out.',
    model: { kind: 'glb', glb: 'servo-sg90', lengthMm: 32, approxSize: true },
    specs: [
      { label: 'Supply', value: '4.8 V nominal', unverified: true },
      { label: 'Stall torque', value: '1.8 kgf·cm', unverified: true },
      { label: 'Speed', value: '0.1 s / 60°', unverified: true },
      { label: 'Control', value: '50 Hz PWM, ~1–2 ms pulse', unverified: true },
      { label: 'Weight', value: '9 g', unverified: true },
    ],
    pinout: [
      {
        label: 'Lead',
        pins: [
          { name: 'Brown', fn: 'Ground' },
          { name: 'Red', fn: 'Supply (+)' },
          { name: 'Orange', fn: 'PWM signal' },
        ],
      },
    ],
    howItWorks:
      'A DC motor, a gear train and a potentiometer on the output shaft form a closed loop. The control chip compares the pot’s position with the pulse width it receives every 20 ms and drives the motor until they match.',
    circuit: {
      title: 'Servo on D9',
      nets: [
        { from: 'Brown', to: 'GND' },
        { from: 'Red', to: '5V', note: 'use a separate 5 V supply for more than one servo' },
        { from: 'Orange', to: 'D9' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Sweep',
      code: `#include <Servo.h>

Servo s;

void setup() { s.attach(9); }

void loop() {
  for (int a = 0; a <= 180; a++) { s.write(a); delay(10); }
  for (int a = 180; a >= 0; a--) { s.write(a); delay(10); }
}`,
    },
    pairsWith: ['arduino-uno', 'nano-servo-shield', 'hc-sr04', 'potentiometer'],
    sources: [
      {
        label: 'Tower Pro SG90 (not yet re-checked)',
        url: 'http://www.towerpro.com.tw/product/sg90-micro-servo/',
        verified: false,
      },
    ],
    keywords: ['servo', 'pwm', 'motor', 'robotics'],
  },
  {
    id: 'dc-motor',
    name: 'DC Hobby Motor',
    category: 'Actuators',
    tagline: 'Volts in, RPM out. Never straight off a GPIO.',
    model: { kind: 'procedural', builder: 'dc-motor' },
    specs: [
      { label: 'Type', value: 'Brushed DC, permanent magnet' },
      { label: 'Speed control', value: 'PWM through a driver' },
      { label: 'Direction', value: 'Reverse the polarity (H-bridge)' },
    ],
    pinout: [
      {
        label: 'Terminals',
        pins: [
          { name: '+', fn: 'Swap with − to reverse' },
          { name: '−', fn: 'Swap with + to reverse' },
        ],
      },
    ],
    howItWorks:
      'Current through the armature windings in a magnetic field makes torque; brushes flip the current every half-turn to keep it spinning. It draws far more current than a pin can give, and kicks back a voltage spike when switched off, so it needs a transistor or H-bridge and a flyback diode.',
    circuit: {
      title: 'Low-side transistor switch',
      nets: [
        { from: 'D3 (PWM)', to: '1 kΩ → BC547 base' },
        { from: 'BC547 emitter', to: 'GND' },
        { from: 'BC547 collector', to: 'Motor −' },
        { from: 'Motor +', to: 'Motor supply +' },
        { from: 'Flyback diode', to: 'Across motor', note: 'cathode to +' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Ramp speed with PWM',
      code: `void setup() { pinMode(3, OUTPUT); }

void loop() {
  for (int duty = 0; duty <= 255; duty += 5) {
    analogWrite(3, duty);   // ~490 Hz PWM on D3
    delay(30);
  }
}`,
    },
    pairsWith: ['bc547', 'battery-9v', 'arduino-uno'],
    sources: [],
    keywords: ['motor', 'pwm', 'h-bridge', 'robot car'],
  },
  {
    id: 'relay-module',
    name: '1-Channel Relay Module',
    category: 'Actuators',
    tagline: 'A 5 V signal switching mains-rated contacts.',
    model: { kind: 'procedural', builder: 'relay-module' },
    specs: [
      { label: 'Relay', value: 'SRD-05VDC-SL-C', unverified: true },
      { label: 'Coil', value: '5 V DC', unverified: true },
      { label: 'Contacts', value: '10 A 250 VAC / 10 A 30 VDC', unverified: true },
      { label: 'Input', value: 'Active low on many modules: check yours' },
    ],
    pinout: [
      {
        label: 'Control',
        pins: [
          { name: 'VCC', fn: '5 V' },
          { name: 'GND', fn: 'Ground' },
          { name: 'IN', fn: 'Drive to switch' },
        ],
      },
      {
        label: 'Load',
        pins: [
          { name: 'NO', fn: 'Normally open' },
          { name: 'COM', fn: 'Common' },
          { name: 'NC', fn: 'Normally closed' },
        ],
      },
    ],
    howItWorks:
      'A transistor on the module energises the relay coil; its magnetic field pulls a contact from NC to NO with an audible click. The load circuit is galvanically isolated from the microcontroller.',
    circuit: {
      title: 'Switch a 12 V lamp',
      nets: [
        { from: 'IN', to: 'D7' },
        { from: 'COM', to: '12 V supply +' },
        { from: 'NO', to: 'Lamp +' },
        { from: 'Lamp −', to: '12 V supply −' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Click every second',
      code: `void setup() { pinMode(7, OUTPUT); }

void loop() {
  digitalWrite(7, LOW);  delay(1000);   // many modules: LOW = on
  digitalWrite(7, HIGH); delay(1000);
}`,
    },
    pairsWith: ['pir', 'esp32', 'arduino-uno'],
    sources: [
      {
        label: 'Songle SRD datasheet (not yet re-checked)',
        url: 'https://www.circuitbasics.com/wp-content/uploads/2015/11/SRD-05VDC-SL-C-Datasheet.pdf',
        verified: false,
      },
    ],
    keywords: ['relay', 'switch', 'mains', 'home automation'],
  },
]
