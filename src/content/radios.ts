/**
 * Chapter 07: five radios, in the order they transmit, plus the ESP32 that
 * forwards everything to the cloud over Wi-Fi. Frequencies place each one on
 * the spectrum chart. Values marked `unverified` carry † until they are checked
 * against datasheet text (the registry entries carry the same flags).
 */
export interface Radio {
  /** Registry id. */
  id: string
  name: string
  /** Centre frequency in MHz, for the log-scale spectrum chart. */
  mhz: number
  band: string
  protocol: string
  /** How it talks to the microcontroller. */
  bus: string
  /** What the link is for, in a few words. */
  role: string
  /** Rings travel in toward the part (receive-only) instead of out. */
  receiveOnly?: boolean
  unverified: boolean
}

export const RADIOS: Radio[] = [
  {
    id: 'rc522',
    name: 'RC522',
    mhz: 13.56,
    band: '13.56 MHz',
    protocol: 'ISO 14443 A',
    bus: 'SPI',
    role: 'Card at a few cm',
    unverified: false,
  },
  {
    id: 'lora-sx1278',
    name: 'SX1278',
    mhz: 433,
    band: '433 MHz',
    protocol: 'LoRa',
    bus: 'SPI',
    role: 'Long range, low rate',
    unverified: true,
  },
  {
    id: 'neo-6m',
    name: 'NEO-6M',
    mhz: 1575.42,
    band: 'GPS L1',
    protocol: 'NMEA 0183 out',
    bus: 'UART',
    role: 'Receive only',
    receiveOnly: true,
    unverified: false,
  },
  {
    id: 'hc-05',
    name: 'HC-05',
    mhz: 2402,
    band: '2.4 GHz',
    protocol: 'Bluetooth SPP',
    bus: 'UART',
    role: 'Phone ↔ board',
    unverified: true,
  },
  {
    id: 'nrf24l01',
    name: 'nRF24L01',
    mhz: 2480,
    band: '2.4 GHz',
    protocol: 'Proprietary packets',
    bus: 'SPI',
    role: 'Board ↔ board',
    unverified: false,
  },
]

/** The gateway: verified figures (Espressif datasheet v5.3, see the registry). */
export const GATEWAY = {
  id: 'esp32',
  name: 'ESP32',
  mhz: 2437,
  band: '2.4 GHz',
  protocol: 'Wi-Fi 802.11 b/g/n',
}
