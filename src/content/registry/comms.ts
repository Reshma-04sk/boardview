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
  {
    id: 'nrf24l01',
    name: 'nRF24L01 2.4 GHz',
    category: 'Comms',
    tagline: 'Two microcontrollers, one invisible wire.',
    model: { kind: 'procedural', builder: 'nrf24l01' },
    specs: [
      { label: 'Band', value: '2.4 GHz ISM' },
      { label: 'Air rate', value: '250 kbps / 1 / 2 Mbps', unverified: true },
      { label: 'Supply', value: '1.9–3.6 V', unverified: true },
      { label: 'Interface', value: 'SPI' },
    ],
    pinout: [
      {
        label: '2 × 4 header',
        pins: [
          { name: 'GND', fn: 'Ground' },
          { name: 'VCC', fn: '3.3 V only' },
          { name: 'CE', fn: 'Chip enable: TX / RX' },
          { name: 'CSN', fn: 'SPI chip select' },
          { name: 'SCK', fn: 'SPI clock' },
          { name: 'MOSI', fn: 'SPI data in' },
          { name: 'MISO', fn: 'SPI data out' },
          { name: 'IRQ', fn: 'Interrupt, active low' },
        ],
      },
    ],
    howItWorks:
      'A packet radio on the same band as Wi-Fi, with no network stack: you pick a channel and a pipe address, write a payload over SPI, and the chip handles the preamble, CRC, acknowledgement and retries.',
    circuit: {
      title: 'nRF24L01 on an Uno',
      nets: [
        { from: 'VCC', to: '3.3V', note: 'Add 10 µF across VCC–GND near the module' },
        { from: 'CE', to: 'D9' },
        { from: 'CSN', to: 'D10' },
        { from: 'SCK', to: 'D13' },
        { from: 'MOSI', to: 'D11' },
        { from: 'MISO', to: 'D12' },
        { from: 'GND', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Send a reading (RF24 library)',
      code: `#include <RF24.h>

RF24 radio(9, 10);                 // CE, CSN
const byte addr[6] = "NODE1";

void setup() {
  radio.begin();
  radio.openWritingPipe(addr);
  radio.stopListening();
}

void loop() {
  int reading = analogRead(A0);
  radio.write(&reading, sizeof(reading));
  delay(500);
}`,
    },
    pairsWith: ['arduino-uno', 'arduino-nano', 'electrolytic-cap'],
    sources: [
      {
        label: 'Nordic nRF24 series page (band only; not recommended for new designs)',
        url: 'https://www.nordicsemi.com/Products/nRF24-series',
        verified: true,
      },
    ],
    keywords: ['nrf24', 'rf24', '2.4ghz', 'spi', 'wireless', 'shockburst'],
  },
  {
    id: 'lora-sx1278',
    name: 'SX1278 LoRa',
    category: 'Comms',
    tagline: 'Slow, tiny packets that go for kilometres.',
    model: { kind: 'procedural', builder: 'lora-sx1278' },
    specs: [
      { label: 'Modulation', value: 'LoRa (Semtech)' },
      { label: 'Chip range', value: '137–525 MHz' },
      { label: 'Band', value: '433 MHz (common modules)', unverified: true },
      { label: 'TX power', value: 'Up to +20 dBm' },
      { label: 'Interface', value: 'SPI' },
    ],
    pinout: [
      {
        label: 'Castellated pads',
        pins: [
          { name: '3.3V', fn: 'Supply' },
          { name: 'GND', fn: 'Ground' },
          { name: 'NSS', fn: 'SPI chip select' },
          { name: 'SCK', fn: 'SPI clock' },
          { name: 'MOSI', fn: 'SPI data in' },
          { name: 'MISO', fn: 'SPI data out' },
          { name: 'RST', fn: 'Reset, active low' },
          { name: 'DIO0', fn: 'Packet sent / received interrupt' },
        ],
      },
    ],
    howItWorks:
      'LoRa spreads each bit across a frequency sweep, a chirp. Longer chirps (a higher spreading factor) can be pulled out from below the noise floor, so the link trades data rate for range.',
    circuit: {
      title: 'SX1278 on an ESP32',
      nets: [
        { from: '3.3V', to: '3V3' },
        { from: 'NSS', to: 'GPIO5' },
        { from: 'SCK', to: 'GPIO18' },
        { from: 'MOSI', to: 'GPIO23' },
        { from: 'MISO', to: 'GPIO19' },
        { from: 'RST', to: 'GPIO14' },
        { from: 'DIO0', to: 'GPIO2' },
        { from: 'GND', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Send a packet (LoRa library)',
      code: `#include <LoRa.h>

void setup() {
  LoRa.setPins(5, 14, 2);          // NSS, RST, DIO0
  LoRa.begin(433E6);
}

void loop() {
  LoRa.beginPacket();
  LoRa.print("t=24.3");
  LoRa.endPacket();
  delay(10000);
}`,
    },
    pairsWith: ['esp32', 'dht22'],
    sources: [
      {
        label: 'Semtech SX1278 product page',
        url: 'https://www.semtech.com/products/wireless-rf/lora-connect/sx1278',
        verified: true,
      },
    ],
    keywords: ['lora', 'sx1278', 'ra-02', '433mhz', 'lpwan', 'long range'],
  },
  {
    id: 'rc522',
    name: 'RC522 RFID',
    category: 'Comms',
    tagline: 'Reads a card from a few centimetres away.',
    model: { kind: 'procedural', builder: 'rc522' },
    specs: [
      { label: 'Chip', value: 'NXP MFRC522' },
      { label: 'Carrier', value: '13.56 MHz' },
      { label: 'Cards', value: 'ISO/IEC 14443 A, MIFARE, NTAG' },
      { label: 'Supply', value: '2.5–3.6 V (3.3 V typ.)' },
    ],
    pinout: [
      {
        label: 'Header',
        pins: [
          { name: 'SDA', fn: 'SPI chip select' },
          { name: 'SCK', fn: 'SPI clock' },
          { name: 'MOSI', fn: 'SPI data in' },
          { name: 'MISO', fn: 'SPI data out' },
          { name: 'IRQ', fn: 'Interrupt (often unused)' },
          { name: 'GND', fn: 'Ground' },
          { name: 'RST', fn: 'Reset' },
          { name: '3.3V', fn: 'Supply' },
        ],
      },
    ],
    howItWorks:
      'The antenna coil drives a 13.56 MHz field. A passive card harvests its power from that field and answers by loading it on and off, and the reader decodes those changes into the card ID and memory blocks.',
    circuit: {
      title: 'RC522 on an Uno',
      nets: [
        { from: 'SDA', to: 'D10' },
        { from: 'SCK', to: 'D13' },
        { from: 'MOSI', to: 'D11' },
        { from: 'MISO', to: 'D12' },
        { from: 'RST', to: 'D9' },
        { from: '3.3V', to: '3.3V' },
        { from: 'GND', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Print a card UID (MFRC522 library)',
      code: `#include <SPI.h>
#include <MFRC522.h>

MFRC522 rfid(10, 9);               // SS, RST

void setup() {
  Serial.begin(9600);
  SPI.begin();
  rfid.PCD_Init();
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return;
  for (byte i = 0; i < rfid.uid.size; i++) Serial.print(rfid.uid.uidByte[i], HEX);
  Serial.println();
  rfid.PICC_HaltA();
}`,
    },
    pairsWith: ['arduino-uno', 'relay-module', 'servo-sg90'],
    sources: [
      {
        label: 'NXP MFRC522 datasheet',
        url: 'https://www.nxp.com/docs/en/data-sheet/MFRC522.pdf',
        verified: true,
      },
    ],
    keywords: ['rfid', 'nfc', 'mfrc522', 'mifare', '13.56mhz', 'card'],
  },
  {
    id: 'neo-6m',
    name: 'NEO-6M GPS',
    category: 'Comms',
    tagline: 'Listens to satellites, prints where you are.',
    model: { kind: 'procedural', builder: 'neo-6m' },
    specs: [
      { label: 'Receiver', value: 'u-blox NEO-6M' },
      { label: 'Signal', value: 'GPS L1 C/A, 50 channels' },
      { label: 'Output', value: 'NMEA 0183 over UART' },
      { label: 'Baud', value: '9600 (module default)', unverified: true },
      { label: 'Fix rate', value: 'Up to 5 Hz' },
    ],
    pinout: [
      {
        label: 'Header',
        pins: [
          { name: 'VCC', fn: 'Supply (module regulates)' },
          { name: 'RX', fn: 'From MCU TX' },
          { name: 'TX', fn: 'NMEA sentences out' },
          { name: 'GND', fn: 'Ground' },
        ],
      },
    ],
    howItWorks:
      'It only receives. Each satellite broadcasts its position and a precise time; the receiver measures how late each signal arrives and solves for its own position from four or more of them, then prints NMEA text lines.',
    circuit: {
      title: 'NEO-6M on an Uno',
      nets: [
        { from: 'TX', to: 'D4 (SoftSerial RX)' },
        { from: 'RX', to: 'D3 (SoftSerial TX)' },
        { from: 'VCC', to: '5V' },
        { from: 'GND', to: 'GND' },
      ],
    },
    code: {
      lang: 'arduino',
      title: 'Echo NMEA sentences',
      code: `#include <SoftwareSerial.h>

SoftwareSerial gps(4, 3);          // RX, TX

void setup() {
  Serial.begin(115200);
  gps.begin(9600);
}

void loop() {
  while (gps.available()) Serial.write(gps.read());   // $GPGGA, $GPRMC ...
}`,
    },
    pairsWith: ['arduino-uno', 'esp32', 'oled-128x64'],
    sources: [
      {
        label: 'u-blox NEO-6 data sheet (GPS.G6-HW-09005)',
        url: 'https://content.u-blox.com/sites/default/files/products/documents/NEO-6_DataSheet_(GPS.G6-HW-09005).pdf',
        verified: true,
      },
    ],
    keywords: ['gps', 'gnss', 'nmea', 'u-blox', 'location'],
  },
]
