import type { Part, Pin } from './types'

const p = (name: string, fn: string): Pin => ({ name, fn })

/** Raspberry Pi 40-pin header, by physical pin number. */
const PI_HEADER: Pin[] = [
  p('3V3', 'Power'),
  p('5V', 'Power'),
  p('GPIO2', 'I²C SDA'),
  p('5V', 'Power'),
  p('GPIO3', 'I²C SCL'),
  p('GND', 'Ground'),
  p('GPIO4', 'GPCLK0'),
  p('GPIO14', 'UART TXD'),
  p('GND', 'Ground'),
  p('GPIO15', 'UART RXD'),
  p('GPIO17', 'GPIO'),
  p('GPIO18', 'PWM0 / PCM CLK'),
  p('GPIO27', 'GPIO'),
  p('GND', 'Ground'),
  p('GPIO22', 'GPIO'),
  p('GPIO23', 'GPIO'),
  p('3V3', 'Power'),
  p('GPIO24', 'GPIO'),
  p('GPIO10', 'SPI0 MOSI'),
  p('GND', 'Ground'),
  p('GPIO9', 'SPI0 MISO'),
  p('GPIO25', 'GPIO'),
  p('GPIO11', 'SPI0 SCLK'),
  p('GPIO8', 'SPI0 CE0'),
  p('GND', 'Ground'),
  p('GPIO7', 'SPI0 CE1'),
  p('ID_SD', 'HAT EEPROM'),
  p('ID_SC', 'HAT EEPROM'),
  p('GPIO5', 'GPIO'),
  p('GND', 'Ground'),
  p('GPIO6', 'GPIO'),
  p('GPIO12', 'PWM0'),
  p('GPIO13', 'PWM1'),
  p('GND', 'Ground'),
  p('GPIO19', 'PCM FS / SPI1 MISO'),
  p('GPIO16', 'GPIO'),
  p('GPIO26', 'GPIO'),
  p('GPIO20', 'PCM DIN / SPI1 MOSI'),
  p('GND', 'Ground'),
  p('GPIO21', 'PCM DOUT / SPI1 SCLK'),
].map((pin, i) => ({ ...pin, name: `${i + 1} · ${pin.name}` }))

export const boards: Part[] = [
  {
    id: 'pi-zero',
    name: 'Raspberry Pi Zero',
    category: 'Boards',
    tagline: 'A full Linux computer on a 65 × 30 mm board.',
    model: { kind: 'glb', glb: 'pi-zero', lengthMm: 65 },
    specs: [
      { label: 'SoC', value: 'Broadcom BCM2835' },
      { label: 'CPU', value: '1 GHz, single core' },
      { label: 'RAM', value: '512 MB' },
      { label: 'Video', value: 'Mini HDMI' },
      { label: 'USB', value: 'Micro USB OTG' },
      { label: 'GPIO', value: '40-pin header, 3.3 V logic', unverified: true },
      { label: 'Size', value: '65 × 30 mm' },
    ],
    pinout: [
      {
        label: 'GPIO, odd pins (1–39)',
        pins: PI_HEADER.filter((_, i) => i % 2 === 0),
        from: [-24.1, 4.2, -9.4],
        to: [24.1, 4.2, -9.4],
      },
      {
        label: 'GPIO, even pins (2–40)',
        pins: PI_HEADER.filter((_, i) => i % 2 === 1),
        from: [-24.1, 4.2, -11.9],
        to: [24.1, 4.2, -11.9],
      },
    ],
    howItWorks:
      'An MPU, not an MCU: the BCM2835 runs Linux from a microSD card, so you write Python, run services and SSH in. GPIO pins are 3.3 V and not 5 V tolerant; timing-critical I/O is better left to a microcontroller.',
    circuit: {
      title: 'LED on GPIO17',
      nets: [
        { from: 'Pin 11 · GPIO17', to: '330 Ω resistor', note: 'limits LED current' },
        { from: '330 Ω resistor', to: 'LED anode (long leg)' },
        { from: 'LED cathode', to: 'Pin 9 · GND' },
      ],
    },
    code: {
      lang: 'python',
      title: 'Blink with gpiozero',
      code: `from gpiozero import LED
from signal import pause

led = LED(17)          # BCM numbering: physical pin 11
led.blink(on_time=0.5, off_time=0.5)
pause()`,
    },
    pairsWith: ['pi-cam', 'oled-128x64', 'dht22', 'breadboard'],
    sources: [
      {
        label: 'Raspberry Pi Zero product page',
        url: 'https://www.raspberrypi.com/products/raspberry-pi-zero/',
        verified: true,
      },
      {
        label: 'Raspberry Pi GPIO documentation',
        url: 'https://www.raspberrypi.com/documentation/computers/raspberry-pi.html',
        verified: false,
      },
    ],
    keywords: ['bcm2835', 'linux', 'mpu', 'gpio', 'raspberry'],
  },
  {
    id: 'arduino-uno',
    name: 'Arduino Uno R3',
    category: 'Boards',
    tagline: 'Bare-metal 5 V control. Every clock cycle is yours.',
    model: { kind: 'glb', glb: 'arduino-uno', lengthMm: 68.6 },
    specs: [
      { label: 'MCU', value: 'ATmega328P' },
      { label: 'Clock', value: '16 MHz' },
      { label: 'Digital I/O', value: '14 (6 PWM)' },
      { label: 'Analog in', value: '6' },
      { label: 'EEPROM', value: '1 KB' },
      { label: 'Flash', value: '32 KB', unverified: true },
      { label: 'SRAM', value: '2 KB', unverified: true },
      { label: 'Logic', value: '5 V', unverified: true },
    ],
    pinout: [
      {
        label: 'Power',
        pins: [
          p('IOREF', 'I/O reference voltage'),
          p('RESET', 'Reset, active low'),
          p('3.3V', '3.3 V out'),
          p('5V', '5 V out'),
          p('GND', 'Ground'),
          p('GND', 'Ground'),
          p('VIN', 'Barrel-jack voltage in'),
        ],
      },
      {
        label: 'Analog',
        pins: ['A0', 'A1', 'A2', 'A3', 'A4 / SDA', 'A5 / SCL'].map((n) =>
          p(
            n,
            n.includes('SDA')
              ? 'Analog in, I²C SDA'
              : n.includes('SCL')
                ? 'Analog in, I²C SCL'
                : 'Analog in (10-bit ADC)',
          ),
        ),
      },
      {
        label: 'Digital',
        pins: [
          p('D0 / RX', 'UART receive'),
          p('D1 / TX', 'UART transmit'),
          p('D2', 'Interrupt 0'),
          p('D3 ~', 'PWM, interrupt 1'),
          p('D4', 'Digital'),
          p('D5 ~', 'PWM'),
          p('D6 ~', 'PWM'),
          p('D7', 'Digital'),
          p('D8', 'Digital'),
          p('D9 ~', 'PWM'),
          p('D10 ~', 'PWM, SPI SS'),
          p('D11 ~', 'PWM, SPI MOSI'),
          p('D12', 'SPI MISO'),
          p('D13', 'SPI SCK, on-board LED'),
        ],
      },
    ],
    howItWorks:
      'An 8-bit microcontroller runs one program in a loop with no operating system, so pin timing is deterministic to the microsecond. The 10-bit ADC reads 0–5 V as 0–1023; PWM pins fake analog output by switching fast.',
    circuit: {
      title: 'Blink the on-board LED',
      nets: [
        { from: 'D13', to: 'On-board LED "L" (through its resistor)', note: 'no wiring needed' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Blink',
      code: `void setup() {
  pinMode(LED_BUILTIN, OUTPUT);   // D13
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
}`,
    },
    pairsWith: ['breadboard', 'lcd-16x2', 'servo-sg90', 'hc-sr04', 'dht22'],
    sources: [
      {
        label: 'Arduino Uno Rev3 (docs.arduino.cc)',
        url: 'https://docs.arduino.cc/hardware/uno-rev3/',
        verified: true,
      },
    ],
    keywords: ['atmega328p', 'avr', 'mcu', 'arduino'],
  },
  {
    id: 'arduino-nano',
    name: 'Arduino Nano',
    category: 'Boards',
    tagline: 'The Uno’s brain, breadboard-sized.',
    model: { kind: 'glb', glb: 'arduino-nano', lengthMm: 45 },
    specs: [
      { label: 'Size', value: '45 × 18 mm' },
      { label: 'MCU', value: 'ATmega328P', unverified: true },
      { label: 'Clock', value: '16 MHz', unverified: true },
      { label: 'Analog in', value: '8 (A0–A7)', unverified: true },
      { label: 'USB', value: 'Mini-B' },
    ],
    pinout: [
      {
        label: 'Left row (from USB end)',
        pins: [
          'D13',
          '3V3',
          'AREF',
          'A0',
          'A1',
          'A2',
          'A3',
          'A4 / SDA',
          'A5 / SCL',
          'A6',
          'A7',
          '5V',
          'RESET',
          'GND',
          'VIN',
        ].map((n) =>
          p(
            n,
            /^A[67]$/.test(n)
              ? 'Analog in only'
              : n.startsWith('A') && n !== 'AREF'
                ? 'Analog in / digital'
                : n === 'D13'
                  ? 'SPI SCK, LED'
                  : n === 'AREF'
                    ? 'ADC reference'
                    : 'Power',
          ),
        ),
      },
      {
        label: 'Right row (from USB end)',
        pins: [
          'D12',
          'D11 ~',
          'D10 ~',
          'D9 ~',
          'D8',
          'D7',
          'D6 ~',
          'D5 ~',
          'D4',
          'D3 ~',
          'D2',
          'GND',
          'RESET',
          'D0 / RX',
          'D1 / TX',
        ].map((n) =>
          p(
            n,
            n.includes('~')
              ? 'PWM'
              : n.includes('RX')
                ? 'UART receive'
                : n.includes('TX')
                  ? 'UART transmit'
                  : n === 'GND'
                    ? 'Ground'
                    : n === 'RESET'
                      ? 'Reset'
                      : 'Digital',
          ),
        ),
      },
    ],
    howItWorks:
      'Same ATmega328P core as the Uno, so the same code runs unchanged. It plugs straight into a breadboard, which makes it the default brain for compact builds; A6 and A7 are analog inputs only.',
    circuit: {
      title: 'Read a potentiometer on A0',
      nets: [
        { from: 'Potentiometer end 1', to: '5V' },
        { from: 'Potentiometer wiper', to: 'A0' },
        { from: 'Potentiometer end 2', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Print a voltage',
      code: `void setup() { Serial.begin(115200); }

void loop() {
  int raw = analogRead(A0);              // 0–1023
  float volts = raw * (5.0 / 1023.0);
  Serial.println(volts, 2);
  delay(100);
}`,
    },
    pairsWith: ['nano-servo-shield', 'breadboard', 'potentiometer', 'oled-128x64'],
    sources: [
      {
        label: 'Arduino Nano (docs.arduino.cc)',
        url: 'https://docs.arduino.cc/hardware/nano/',
        verified: true,
      },
    ],
    keywords: ['atmega328p', 'mcu', 'arduino', 'breadboard'],
  },
  {
    id: 'esp32',
    name: 'ESP32 DevKit',
    category: 'Boards',
    tagline: 'Two cores, Wi-Fi and Bluetooth for the price of a sandwich.',
    model: { kind: 'glb', glb: 'esp32', lengthMm: 51, approxSize: true },
    specs: [
      { label: 'CPU', value: 'Xtensa LX6, up to 240 MHz' },
      { label: 'SRAM', value: '520 KB' },
      { label: 'Wi-Fi', value: '802.11 b/g/n, 2.4 GHz' },
      { label: 'Bluetooth', value: 'v4.2 BR/EDR + LE' },
      { label: 'Logic', value: '3.3 V' },
    ],
    pinout: [
      {
        label: 'Common pins (layout varies by DevKit)',
        pins: [
          p('3V3', '3.3 V out'),
          p('GND', 'Ground'),
          p('VIN / 5V', 'USB 5 V'),
          p('EN', 'Reset, active low'),
          p('GPIO21', 'I²C SDA (default)'),
          p('GPIO22', 'I²C SCL (default)'),
          p('GPIO1 / TX0', 'UART0 TX'),
          p('GPIO3 / RX0', 'UART0 RX'),
          p('GPIO34–39', 'Input only'),
        ],
      },
    ],
    howItWorks:
      'A dual-core microcontroller with a radio on the same chip: one core can run the Wi-Fi stack while the other runs your loop. Program it with the Arduino core or ESP-IDF; every GPIO is 3.3 V.',
    circuit: {
      title: 'Read a DHT22 and publish over Wi-Fi',
      nets: [
        { from: 'DHT22 VCC', to: '3V3' },
        { from: 'DHT22 DATA', to: 'GPIO4', note: '10 kΩ pull-up to 3V3 if the module has none' },
        { from: 'DHT22 GND', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Join Wi-Fi',
      code: `#include <WiFi.h>

void setup() {
  Serial.begin(115200);
  WiFi.begin("lab-net", "password");
  while (WiFi.status() != WL_CONNECTED) delay(250);
  Serial.println(WiFi.localIP());
}

void loop() {}`,
    },
    pairsWith: ['dht22', 'oled-128x64', 'relay-module', 'esp32-cam-shield'],
    sources: [
      {
        label: 'Espressif ESP32 Series datasheet v5.3',
        url: 'https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf',
        verified: true,
      },
    ],
    keywords: ['espressif', 'wifi', 'bluetooth', 'iot', 'mcu'],
  },
  {
    id: 'nano-servo-shield',
    name: 'Nano I/O Servo Shield',
    category: 'Boards',
    tagline: 'Every Nano pin broken out as signal, power, ground.',
    model: { kind: 'glb', glb: 'nano-servo-shield', lengthMm: 60, approxSize: true },
    specs: [
      { label: 'Fits', value: 'Arduino Nano' },
      { label: 'Breakout', value: 'S / V / G triples per pin' },
    ],
    pinout: [
      {
        label: 'Each I/O triple',
        pins: [p('S', 'Signal (the Nano pin)'), p('V', 'Supply'), p('G', 'Ground')],
      },
    ],
    howItWorks:
      'A carrier board: the Nano plugs into the middle and each pin is repeated next to its own power and ground pins, so servos and sensors connect with one 3-pin plug each and no breadboard.',
    circuit: {
      title: 'One servo per triple',
      nets: [{ from: 'Servo plug (brown, red, orange)', to: 'D9 triple (G, V, S)' }],
    },
    pairsWith: ['arduino-nano', 'servo-sg90'],
    sources: [
      {
        label: 'Model page (Sketchfab)',
        url: 'https://sketchfab.com/3d-models/arduino-nano-servo-shield-26c682ce627a4b5c8cce0b0637060ce0',
        verified: false,
      },
    ],
    keywords: ['shield', 'expansion', 'breakout'],
  },
  {
    id: 'breadboard',
    name: 'Breadboard',
    category: 'Boards',
    tagline: 'Prototype without solder.',
    model: {
      kind: 'glb',
      glb: 'breadboard',
      lengthMm: 165,
      approxSize: true,
      // The source file is a whole teaching scene (a 3D "Breadboard" title, meters, labels,
      // logic ICs, wiring). Only Breadboard_3 is the board itself; drop the rest.
      hide: [
        '^(Text|Breadboard|Wiring|Output_Y|Volt_and_Amp_Meter|Components?(_1)?|CINEMA_4D_Editor)$',
        '^Minus_Sign',
        '^Input_',
      ],
    },
    specs: [
      { label: 'Pitch', value: '2.54 mm (0.1 in)' },
      { label: 'Terminal strips', value: '5 holes per connected group' },
      { label: 'Power rails', value: 'Run the full length' },
    ],
    pinout: [
      {
        label: 'Connectivity',
        pins: [
          p('a–e', 'One connected group per row'),
          p('f–j', 'One connected group per row'),
          p('+ / −', 'Power rails, lengthwise'),
        ],
      },
    ],
    howItWorks:
      'Spring clips under each row of five holes join anything plugged into that row. The centre channel separates the two halves so a DIP chip can straddle it with each pin on its own row.',
    circuit: {
      title: 'Feed the rails',
      nets: [
        { from: 'Arduino 5V', to: '+ rail' },
        { from: 'Arduino GND', to: '− rail' },
      ],
    },
    pairsWith: ['arduino-uno', 'arduino-nano', 'resistor', 'led', 'ne555'],
    sources: [
      {
        label: 'Model page (Sketchfab)',
        url: 'https://sketchfab.com/3d-models/breadboard-49f5ff2407f14b8da36e00d25cffa26d',
        verified: false,
      },
    ],
    keywords: ['solderless', 'prototype', 'protoboard'],
  },
]
