import type { Part } from './types'

export const sensors: Part[] = [
  {
    id: 'dht22',
    name: 'DHT22 (AM2302)',
    category: 'Sensors',
    tagline: 'Temperature and humidity on one wire.',
    model: { kind: 'glb', glb: 'dht22', lengthMm: 40, approxSize: true },
    specs: [
      { label: 'Supply', value: '3.3–6 V DC', unverified: true },
      { label: 'Temperature', value: '−40 to 80 °C, ±0.5 °C', unverified: true },
      { label: 'Humidity', value: '0–100 %RH, ±2 %RH', unverified: true },
      { label: 'Sample period', value: '2 s', unverified: true },
      { label: 'Interface', value: 'Single-wire digital' },
    ],
    pinout: [
      {
        label: 'Module header (order varies by vendor; read the silkscreen)',
        pins: [
          { name: '+ / VCC', fn: 'Supply' },
          { name: 'OUT / DATA', fn: 'Single-wire data' },
          { name: '− / GND', fn: 'Ground' },
        ],
      },
    ],
    howItWorks:
      'A capacitive humidity element and a thermistor are read by an on-board chip, which sends both values as a 40-bit frame over one data line. Read it no faster than once every 2 seconds or you get the previous value.',
    circuit: {
      title: 'DHT22 on an Uno',
      nets: [
        { from: 'VCC', to: '5V' },
        { from: 'DATA', to: 'D2', note: '10 kΩ pull-up to VCC if the module has none' },
        { from: 'GND', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Read temperature and humidity',
      code: `#include <DHT.h>          // Adafruit "DHT sensor library"

DHT dht(2, DHT22);

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  delay(2000);                    // sensor updates every 2 s
  float h = dht.readHumidity();
  float t = dht.readTemperature();
  if (isnan(h) || isnan(t)) return;
  Serial.print(t); Serial.print(" C  ");
  Serial.print(h); Serial.println(" %RH");
}`,
    },
    pairsWith: ['esp32', 'oled-128x64', 'arduino-uno'],
    sources: [
      {
        label: 'Aosong AM2302 datasheet (not yet re-checked)',
        url: 'https://www.sparkfun.com/datasheets/Sensors/Temperature/DHT22.pdf',
        verified: false,
      },
    ],
    keywords: ['am2302', 'temperature', 'humidity', 'weather'],
  },
  {
    id: 'hc-sr04',
    name: 'HC-SR04 Ultrasonic',
    category: 'Sensors',
    tagline: 'Distance by echo: 2 cm to 4 m.',
    model: { kind: 'procedural', builder: 'hc-sr04' },
    specs: [
      { label: 'Supply', value: '5 V DC, 15 mA' },
      { label: 'Range', value: '2 cm – 4 m' },
      { label: 'Beam angle', value: '15°' },
      { label: 'Trigger', value: '10 µs TTL pulse' },
      { label: 'Conversion', value: 'µs ÷ 58 = cm' },
    ],
    pinout: [
      {
        label: 'Header',
        pins: [
          { name: 'VCC', fn: '5 V' },
          { name: 'Trig', fn: 'Start a measurement' },
          { name: 'Echo', fn: 'High for the round-trip time' },
          { name: 'GND', fn: 'Ground' },
        ],
        from: [-3.8, -8, 2],
        to: [3.8, -8, 2],
      },
    ],
    howItWorks:
      'A 10 µs pulse on Trig makes one transducer fire a burst of ultrasound; the other listens for the echo. Echo stays high for the round trip, so distance is that time times the speed of sound, halved. Leave over 60 ms between measurements.',
    circuit: {
      title: 'HC-SR04 on an Uno',
      nets: [
        { from: 'VCC', to: '5V' },
        { from: 'Trig', to: 'D9' },
        { from: 'Echo', to: 'D10', note: '5 V output: divide down for 3.3 V boards' },
        { from: 'GND', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Measure distance',
      code: `const int TRIG = 9, ECHO = 10;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

void loop() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);   // 10 us trigger
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000);
  Serial.println(us / 58.0);                         // cm, per datasheet
  delay(60);
}`,
    },
    pairsWith: ['arduino-uno', 'servo-sg90', 'lcd-16x2'],
    sources: [
      {
        label: 'ElecFreaks HC-SR04 datasheet',
        url: 'https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf',
        verified: true,
      },
    ],
    keywords: ['ultrasonic', 'distance', 'sonar', 'range'],
  },
  {
    id: 'pir',
    name: 'HC-SR501 PIR',
    category: 'Sensors',
    tagline: 'Sees body heat move.',
    model: { kind: 'procedural', builder: 'pir' },
    specs: [
      { label: 'Supply', value: '4.5–20 V', unverified: true },
      { label: 'Output', value: '3.3 V high on motion', unverified: true },
      { label: 'Adjust', value: 'Delay and sensitivity trimmers' },
    ],
    pinout: [
      {
        label: 'Header',
        pins: [
          { name: 'VCC', fn: 'Supply' },
          { name: 'OUT', fn: 'High while motion is detected' },
          { name: 'GND', fn: 'Ground' },
        ],
      },
    ],
    howItWorks:
      'A pyroelectric element with two halves sits behind a Fresnel lens. A warm body crossing the field heats one half before the other, and the difference triggers the output. It detects change, not presence: a person standing still disappears.',
    circuit: {
      title: 'PIR to an LED',
      nets: [
        { from: 'VCC', to: '5V' },
        { from: 'OUT', to: 'D2' },
        { from: 'GND', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Motion alarm',
      code: `void setup() {
  pinMode(2, INPUT);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, digitalRead(2));
}`,
    },
    pairsWith: ['relay-module', 'arduino-uno', 'esp32'],
    sources: [
      {
        label: 'HC-SR501 datasheet (not yet re-checked)',
        url: 'https://www.mpja.com/download/31227sc.pdf',
        verified: false,
      },
    ],
    keywords: ['motion', 'pyroelectric', 'security', 'infrared'],
  },
  {
    id: 'ldr',
    name: 'Photoresistor (LDR)',
    category: 'Sensors',
    tagline: 'A resistor that reads the room’s light.',
    model: { kind: 'procedural', builder: 'ldr' },
    specs: [
      { label: 'Type', value: 'CdS photoconductive cell' },
      { label: 'Behaviour', value: 'Resistance falls as light rises' },
    ],
    pinout: [
      {
        label: 'Leads',
        pins: [
          { name: 'Lead 1', fn: 'Not polarised' },
          { name: 'Lead 2', fn: 'Not polarised' },
        ],
      },
    ],
    howItWorks:
      'Light frees charge carriers in a cadmium-sulphide track, so its resistance drops in brightness. Put it in a voltage divider with a fixed resistor and the midpoint voltage tracks the light level.',
    circuit: {
      title: 'Voltage divider into A0',
      nets: [
        { from: 'LDR lead 1', to: '5V' },
        { from: 'LDR lead 2', to: 'A0' },
        { from: 'A0', to: '10 kΩ resistor to GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Light level',
      code: `void setup() { Serial.begin(9600); }

void loop() {
  int light = analogRead(A0);   // brighter = higher
  Serial.println(light);
  delay(200);
}`,
    },
    pairsWith: ['resistor', 'arduino-uno', 'led'],
    sources: [],
    keywords: ['light', 'photocell', 'cds', 'gl5528'],
  },
  {
    id: 'pi-cam',
    name: 'Raspberry Pi Camera v2.1',
    category: 'Sensors',
    tagline: 'An 8-megapixel eye on one ribbon.',
    model: { kind: 'glb', glb: 'pi-cam', lengthMm: 25, rotation: [-Math.PI / 2, 0, 0] },
    specs: [
      { label: 'Sensor', value: 'Sony IMX219', unverified: true },
      { label: 'Resolution', value: '3280 × 2464', unverified: true },
      { label: 'Lens', value: '3.04 mm, F2.0', unverified: true },
      { label: 'Interface', value: 'MIPI CSI-2 ribbon' },
    ],
    pinout: [{ label: 'Connector', pins: [{ name: 'CSI-2', fn: 'Ribbon to the Pi camera port' }] }],
    howItWorks:
      'The sensor streams raw frames over MIPI CSI-2 straight into the Pi’s image pipeline, so capture and encoding run on dedicated hardware instead of the CPU.',
    circuit: {
      title: 'Connect',
      nets: [
        {
          from: 'Camera ribbon',
          to: 'Pi CSI port',
          note: 'contacts toward the board, power off first',
        },
      ],
    },
    code: {
      lang: 'python',
      title: 'Take a photo (Picamera2)',
      code: `from picamera2 import Picamera2

cam = Picamera2()
cam.start()
cam.capture_file("frame.jpg")`,
    },
    pairsWith: ['pi-zero'],
    sources: [
      {
        label: 'Raspberry Pi camera documentation',
        url: 'https://www.raspberrypi.com/documentation/accessories/camera.html',
        verified: false,
      },
    ],
    keywords: ['imx219', 'csi', 'camera', 'vision'],
  },
]
