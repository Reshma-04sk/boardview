/** A 3D-model part. `position` is the rest position in model space (cm); the part moves by `explodedOffset` in explode view. */
export interface Part {
  name: string
  position: [number, number, number]
  explodedOffset: [number, number, number]
}

/**
 * A pin, with values taken from the manufacturer datasheet.
 * `null` means the value has not been verified yet (see the TODO in CHANGELOG.md).
 * `anchor` is where the pin marker and leader line sit in model space (cm).
 */
export interface Pin {
  number: number | null
  name: string
  function: string | null
  voltageMin: number | null
  voltageMax: number | null
  source: string | null
  anchor: [number, number, number] | null
}

export interface ComponentData {
  id: string
  name: string
  category: string
  summary: string
  /** Path to the GLB, served from /public, e.g. /models/esp32-devkit.glb */
  model: string
  /** True when the model is a placeholder built in Blender, not a licensed third-party model. */
  placeholder: boolean
  /** Static image shown when WebGL is unavailable, e.g. /images/esp32-devkit.svg */
  staticImage: string
  parts: Part[]
  pins: Pin[]
  sourceUrl: string | null
}

export interface Project {
  title: string
  summary: string
  link: string | null
  result: string | null
  tags: string[]
}
