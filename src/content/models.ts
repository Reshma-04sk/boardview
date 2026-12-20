import manifest from '../../public/models/manifest.json'

/** One compressed GLB, as written by scripts/models.mjs. Real sizes live in the registry. */
export interface ModelEntry {
  id: string
  file: string
  url: string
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

export const models: ModelEntry[] = manifest

export function model(id: string): ModelEntry {
  const m = models.find((entry) => entry.id === id)
  if (!m) throw new Error(`Unknown model "${id}"; run npm run models`)
  return m
}
