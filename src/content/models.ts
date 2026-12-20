import manifest from '../../public/models/manifest.json'

/** One compressed GLB, as written by scripts/models.mjs. */
export interface ModelEntry {
  id: string
  url: string
  /** Real longest side of the board in millimetres; 1 world unit = 10 mm. */
  lengthMm: number
  approxSize: boolean
  bytes: number
  credit: {
    title: string
    author: string
    authorUrl: string | null
    license: string
    licenseUrl: string | null
    source: string | null
  }
}

export const models = manifest as ModelEntry[]

export function model(id: string): ModelEntry {
  const m = models.find((entry) => entry.id === id)
  if (!m) throw new Error(`Unknown model "${id}"; run npm run models`)
  return m
}
