/**
 * Chapter 09: four systems built only from parts in the registry. Each is a
 * build sheet: what senses, what decides, what acts, and how it reports.
 * `repo` is null until there is a real write-up to link; the card then shows none.
 */
export interface Project {
  id: string
  title: string
  line: string
  /** Registry ids, in signal order. */
  inputs: string[]
  brain: string
  outputs: string[]
  /** How it reports or is controlled. */
  link: string
  /** Write-up or source, when there is one. */
  repo: string | null
}

export const PROJECTS: Project[] = [
  {
    id: 'smart-home',
    title: 'Smart home node',
    line: 'Motion turns the lights on; the room’s climate goes to a dashboard.',
    inputs: ['pir', 'dht22'],
    brain: 'esp32',
    outputs: ['relay-module', 'oled-128x64'],
    link: 'Wi-Fi → MQTT dashboard',
    repo: null,
  },
  {
    id: 'weather',
    title: 'Weather station',
    line: 'A battery node on a fence post, reporting over LoRa every ten minutes.',
    inputs: ['dht22', 'ldr'],
    brain: 'arduino-nano',
    outputs: ['lora-sx1278'],
    link: 'LoRa → ESP32 gateway → cloud',
    repo: null,
  },
  {
    id: 'robot-car',
    title: 'Robot car',
    line: 'Steers away from walls on its own, or takes orders from a phone.',
    inputs: ['hc-sr04', 'hc-05'],
    brain: 'arduino-uno',
    outputs: ['dc-motor', 'servo-sg90'],
    link: 'Bluetooth SPP ← phone',
    repo: null,
  },
  {
    id: 'security',
    title: 'Security system',
    line: 'A card opens the door. Motion without a card takes a photo.',
    inputs: ['rc522', 'pir', 'pi-cam'],
    brain: 'pi-zero',
    outputs: ['relay-module'],
    link: 'Photo alert → phone',
    repo: null,
  },
]
