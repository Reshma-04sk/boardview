import { actuators } from './actuators'
import { boards } from './boards'
import { comms } from './comms'
import { displays } from './displays'
import { passives } from './passives'
import { power } from './power'
import { sensors } from './sensors'
import type { Category, Part } from './types'

export * from './types'

/** Every registered part, in category order. */
export const parts: Part[] = [
  ...boards,
  ...sensors,
  ...actuators,
  ...displays,
  ...comms,
  ...passives,
  ...power,
]

const byId = new Map(parts.map((p) => [p.id, p]))

export function getPart(id: string): Part | undefined {
  return byId.get(id)
}

export function partsIn(category: Category): Part[] {
  return parts.filter((p) => p.category === category)
}

/** Case-insensitive search over name, tagline, category, keywords and spec values. */
export function searchParts(query: string, category: Category | 'All' = 'All'): Part[] {
  const q = query.trim().toLowerCase()
  return parts.filter((p) => {
    if (category !== 'All' && p.category !== category) return false
    if (!q) return true
    const hay = [
      p.name,
      p.tagline,
      p.category,
      ...(p.keywords ?? []),
      ...p.specs.map((s) => s.value),
    ]
      .join(' ')
      .toLowerCase()
    return q.split(/\s+/).every((word) => hay.includes(word))
  })
}
