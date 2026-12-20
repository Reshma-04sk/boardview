import type { Part } from './types'

export const displays: Part[] = [
  {
    id: 'oled-128x64',
    name: '0.96" OLED 128×64',
    category: 'Displays',
    tagline: 'Every pixel lights itself. Two wires.',
    model: { kind: 'glb', glb: 'oled-128x64', lengthMm: 27, approxSize: true },
    specs: [
      { label: 'Resolution', value: '128 × 64' },
      { label: 'Driver', value: 'SSD1306', unverified: true },
      { label: 'Interface', value: 'I²C (4-pin modules)' },
      { label: 'I²C address', value: '0x3C typical, 0x3D alt', unverified: true },
    ],
    pinout: [
      {
        label: 'Header',
        pins: [
          { name: 'GND', fn: 'Ground' },
          { name: 'VCC', fn: 'Supply' },
          { name: 'SCL', fn: 'I²C clock' },
          { name: 'SDA', fn: 'I²C data' },
        ],
      },
    ],
    howItWorks:
      'Organic LEDs emit their own light, so black pixels are simply off: deep contrast and no backlight. The driver chip holds a 1-bit frame buffer; you draw into a copy in RAM and push it over I²C.',
    circuit: {
      title: 'OLED on an Uno (I²C)',
      nets: [
        { from: 'GND', to: 'GND' },
        { from: 'VCC', to: '5V', note: 'check the module accepts 5 V' },
        { from: 'SCL', to: 'A5 / SCL' },
        { from: 'SDA', to: 'A4 / SDA' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Hello, OLED',
      code: `#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);

void setup() {
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(2);
  oled.println("SILICON");
  oled.display();
}

void loop() {}`,
    },
    pairsWith: ['esp32', 'dht22', 'arduino-nano'],
    sources: [
      {
        label: 'Solomon Systech SSD1306 datasheet (not yet re-checked)',
        url: 'https://cdn-shop.adafruit.com/datasheets/SSD1306.pdf',
        verified: false,
      },
    ],
    keywords: ['ssd1306', 'oled', 'i2c', 'screen'],
  },
  {
    id: 'lcd-16x2',
    name: 'LCD 16×2 Character',
    category: 'Displays',
    tagline: 'Thirty-two characters, the classic way.',
    model: { kind: 'glb', glb: 'lcd-16x2', lengthMm: 80, approxSize: true },
    specs: [
      { label: 'Format', value: '16 characters × 2 lines' },
      { label: 'Controller', value: 'HD44780-compatible' },
      { label: 'Bus', value: '4- or 8-bit parallel' },
      { label: 'Backlight', value: 'LED, pins A and K' },
    ],
    pinout: [
      {
        label: '16-pin header',
        pins: [
          { name: '1 · VSS', fn: 'Ground' },
          { name: '2 · VDD', fn: '5 V' },
          { name: '3 · V0', fn: 'Contrast (pot wiper)' },
          { name: '4 · RS', fn: 'Register select' },
          { name: '5 · RW', fn: 'Read/write (tie low)' },
          { name: '6 · E', fn: 'Enable strobe' },
          { name: '7 · D0', fn: 'Data (8-bit mode)' },
          { name: '8 · D1', fn: 'Data (8-bit mode)' },
          { name: '9 · D2', fn: 'Data (8-bit mode)' },
          { name: '10 · D3', fn: 'Data (8-bit mode)' },
          { name: '11 · D4', fn: 'Data' },
          { name: '12 · D5', fn: 'Data' },
          { name: '13 · D6', fn: 'Data' },
          { name: '14 · D7', fn: 'Data' },
          { name: '15 · A', fn: 'Backlight +' },
          { name: '16 · K', fn: 'Backlight −' },
        ],
      },
    ],
    howItWorks:
      'The controller stores characters and draws them from a built-in font. In 4-bit mode you send each byte as two nibbles on D4–D7, cutting the wiring to six signal lines. A potentiometer on V0 sets contrast.',
    circuit: {
      title: 'Arduino LiquidCrystal wiring',
      nets: [
        { from: 'RS', to: 'D12' },
        { from: 'E', to: 'D11' },
        { from: 'D4, D5, D6, D7', to: 'D5, D4, D3, D2' },
        { from: 'RW, VSS, K', to: 'GND' },
        { from: 'VDD', to: '5V' },
        { from: 'A', to: '5V through 220 Ω' },
        { from: 'V0', to: '10 kΩ pot wiper' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Hello, LCD',
      code: `#include <LiquidCrystal.h>

LiquidCrystal lcd(12, 11, 5, 4, 3, 2);   // RS, E, D4, D5, D6, D7

void setup() {
  lcd.begin(16, 2);
  lcd.print("SILICON");
}

void loop() {
  lcd.setCursor(0, 1);
  lcd.print(millis() / 1000);
}`,
    },
    pairsWith: ['arduino-uno', 'potentiometer', 'hc-sr04'],
    sources: [
      {
        label: 'Arduino LiquidCrystal guide',
        url: 'https://docs.arduino.cc/learn/electronics/lcd-displays/',
        verified: false,
      },
    ],
    keywords: ['hd44780', 'lcd', 'character', 'liquidcrystal'],
  },
]
