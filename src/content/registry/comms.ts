import type { Part } from './types'

export const comms: Part[] = [
  {
    id: 'esp32-cam-shield',
    name: 'ESP32-CAM Shield',
    category: 'Comms',
    tagline: 'A Wi-Fi camera on a Wemos D1 mini footprint.',
    model: { kind: 'glb', glb: 'esp32-cam-shield', lengthMm: 40, approxSize: true },
    specs: [
      { label: 'Module', value: 'ESP32 (WROOM-32 class)' },
      { label: 'Radio', value: 'Wi-Fi 802.11 b/g/n + Bluetooth' },
      { label: 'Form factor', value: 'Wemos D1 mini shield' },
    ],
    pinout: [
      {
        label: 'D1 mini header',
        pins: [
          { name: '5V', fn: 'Supply' },
          { name: 'GND', fn: 'Ground' },
          { name: 'D1–D8', fn: 'GPIO (mapped by the shield)' },
        ],
      },
    ],
    howItWorks:
      'An ESP32 module drives a small camera and streams frames over Wi-Fi, so the image leaves the board without a cable. The shield footprint lets it stack on the D1 mini ecosystem.',
    circuit: {
      title: 'Power',
      nets: [
        { from: '5V', to: 'USB 5 V supply', note: 'camera + radio peaks need a solid supply' },
      ],
    },
    pairsWith: ['esp32', 'pir'],
    sources: [
      {
        label: 'Model page (Sketchfab)',
        url: 'https://sketchfab.com/3d-models/camera-shield-esp32-cam-wemos-d1-mini-96f87f90fd83441d94b2e6f646e06661',
        verified: false,
      },
    ],
    keywords: ['esp32-cam', 'wifi', 'camera', 'stream', 'd1 mini'],
  },
  {
    id: 'hc-05',
    name: 'HC-05 Bluetooth',
    category: 'Comms',
    tagline: 'A wireless serial cable.',
    model: { kind: 'procedural', builder: 'hc-05' },
    specs: [
      { label: 'Profile', value: 'Bluetooth Classic SPP', unverified: true },
      { label: 'Default baud', value: '9600 (data), 38400 (AT)', unverified: true },
      { label: 'Logic', value: '3.3 V on RXD: divide 5 V TX', unverified: true },
    ],
    pinout: [
      {
        label: 'Header',
        pins: [
          { name: 'EN / KEY', fn: 'High = AT command mode' },
          { name: 'VCC', fn: 'Supply' },
          { name: 'GND', fn: 'Ground' },
          { name: 'TXD', fn: 'To MCU RX' },
          { name: 'RXD', fn: 'From MCU TX (3.3 V)' },
          { name: 'STATE', fn: 'High when paired' },
        ],
      },
    ],
    howItWorks:
      'It speaks Serial Port Profile: once a phone pairs, whatever the Arduino prints arrives on the phone, and vice versa. To the microcontroller it is just another UART.',
    circuit: {
      title: 'HC-05 on SoftwareSerial',
      nets: [
        { from: 'TXD', to: 'D10 (SoftSerial RX)' },
        { from: 'RXD', to: 'D11 through 1 kΩ / 2 kΩ divider' },
        { from: 'VCC', to: '5V' },
        { from: 'GND', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Bridge Bluetooth to USB serial',
      code: `#include <SoftwareSerial.h>

SoftwareSerial bt(10, 11);   // RX, TX

void setup() {
  Serial.begin(9600);
  bt.begin(9600);
}

void loop() {
  if (bt.available()) Serial.write(bt.read());
  if (Serial.available()) bt.write(Serial.read());
}`,
    },
    pairsWith: ['arduino-uno', 'relay-module'],
    sources: [],
    keywords: ['bluetooth', 'spp', 'uart', 'wireless'],
  },
]
