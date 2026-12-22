/**
 * The component registry: one entry per part. Everything on /explore, in the
 * inspect view, in compare mode and in the story chapters reads from here.
 *
 * Adding a part = drop its .glb into the source folder, run `npm run models`,
 * and add one `Part` object to the right category file in this folder.
 */
import type { Vec3 } from '@/lib/timeline'

export const CATEGORIES = [
  'Boards',
  'Sensors',
  'Actuators',
  'Displays',
  'Comms',
  'Passives',
  'Power',
] as const
export type Category = (typeof CATEGORIES)[number]

/** Procedural models built in Three.js (see components/parts/procedural). */
export type ProceduralId =
  | 'resistor'
  | 'ceramic-cap'
  | 'electrolytic-cap'
  | 'led'
  | 'bjt-to92'
  | 'dip8'
  | 'potentiometer'
  | 'tactile-button'
  | 'battery-9v'
  | 'regulator-to220'
  | 'hc-sr04'
  | 'pir'
  | 'ldr'
  | 'relay-module'
  | 'dc-motor'
  | 'hc-05'
  | 'nrf24l01'
  | 'lora-sx1278'
  | 'rc522'
  | 'neo-6m'

export type ModelRef =
  | {
      kind: 'glb'
      /** Id in public/models/manifest.json (file name without .glb). */
      glb: string
      /** Real longest dimension of the part in millimetres (1 world unit = 10 mm). */
      lengthMm: number
      /** True when the exact variant the artist modelled is unknown. */
      approxSize?: boolean
      /** Euler rotation (radians) that brings the model to its "front" pose: top up, header toward the viewer. */
      rotation?: Vec3
      /** Regex sources for node names to drop (stray text, editor helpers baked into the file). */
      hide?: string[]
    }
  | { kind: 'procedural'; builder: ProceduralId }

export interface Pin {
  name: string
  /** What the pin does, in a few words. */
  fn: string
}

/**
 * A row of pins. `from`/`to` are positions in millimetres relative to the
 * centre of the part in its front pose (x right, y up, z toward the viewer);
 * pins are spaced evenly between them. Omit them when the positions on the
 * model have not been calibrated: the pins are still listed, just not pinned in 3D.
 */
export interface Header {
  label?: string
  pins: Pin[]
  from?: Vec3
  to?: Vec3
}

export interface Spec {
  label: string
  value: string
  /** True when the value has not yet been checked against datasheet text. Shown with a † mark. */
  unverified?: boolean
}

/** One line of a netlist: "DATA → D2" with an optional note. */
export interface Net {
  from: string
  to: string
  note?: string
}

export interface CodeSample {
  lang: 'arduino' | 'python'
  title: string
  code: string
}

export interface SourceLink {
  label: string
  url: string
  /** True when the values were checked against this document's text. */
  verified: boolean
}

export interface Part {
  id: string
  name: string
  category: Category
  /** One line, engineer's voice. */
  tagline: string
  model: ModelRef
  specs: Spec[]
  pinout: Header[]
  /** Two or three sentences. */
  howItWorks: string
  circuit: { title: string; nets: Net[] }
  code?: CodeSample
  /** Ids of other registry parts. */
  pairsWith: string[]
  sources: SourceLink[]
  /** Searchable extras (chip names, protocols, aliases). */
  keywords?: string[]
}
