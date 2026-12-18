import type { ComponentData, Part, Pin, Project } from './types'

type Vec3 = [number, number, number]

function fail(where: string, message: string): never {
  throw new Error(`Invalid ${where}: ${message}`)
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function expectString(value: unknown, where: string): string {
  if (typeof value !== 'string' || value.length === 0) fail(where, 'expected a non-empty string')
  return value
}

function expectNullableString(value: unknown, where: string): string | null {
  if (value === null) return null
  return expectString(value, where)
}

function expectNullableNumber(value: unknown, where: string): number | null {
  if (value === null) return null
  if (typeof value !== 'number' || !Number.isFinite(value)) fail(where, 'expected a number or null')
  return value
}

function expectVec3(value: unknown, where: string): Vec3 {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) {
    fail(where, 'expected [x, y, z] numbers')
  }
  return value as Vec3
}

function parsePart(value: unknown, where: string): Part {
  if (!isObject(value)) fail(where, 'expected an object')
  return {
    name: expectString(value.name, `${where}.name`),
    position: expectVec3(value.position, `${where}.position`),
    explodedOffset: expectVec3(value.explodedOffset, `${where}.explodedOffset`),
  }
}

function parsePin(value: unknown, where: string): Pin {
  if (!isObject(value)) fail(where, 'expected an object')
  const voltageMin = expectNullableNumber(value.voltageMin, `${where}.voltageMin`)
  const voltageMax = expectNullableNumber(value.voltageMax, `${where}.voltageMax`)
  if (voltageMin !== null && voltageMax !== null && voltageMin > voltageMax) {
    fail(where, 'voltageMin is greater than voltageMax')
  }
  return {
    number: expectNullableNumber(value.number, `${where}.number`),
    name: expectString(value.name, `${where}.name`),
    function: expectNullableString(value.function, `${where}.function`),
    voltageMin,
    voltageMax,
    source: expectNullableString(value.source, `${where}.source`),
    anchor: value.anchor === null ? null : expectVec3(value.anchor, `${where}.anchor`),
  }
}

/** Validate one component JSON file. Throws with the field path when the data is wrong. */
export function parseComponent(input: unknown, origin = 'component'): ComponentData {
  if (!isObject(input)) fail(origin, 'expected an object')
  const id = expectString(input.id, `${origin}.id`)
  const where = `component "${id}"`
  if (!Array.isArray(input.parts)) fail(where, 'parts must be an array')
  if (!Array.isArray(input.pins)) fail(where, 'pins must be an array')
  if (typeof input.placeholder !== 'boolean') fail(where, 'placeholder must be true or false')

  const parts = input.parts.map((p, i) => parsePart(p, `${where} parts[${i}]`))
  const partNames = new Set<string>()
  for (const part of parts) {
    if (partNames.has(part.name)) fail(where, `duplicate part name "${part.name}"`)
    partNames.add(part.name)
  }

  return {
    id,
    name: expectString(input.name, `${where}.name`),
    category: expectString(input.category, `${where}.category`),
    summary: expectString(input.summary, `${where}.summary`),
    model: expectString(input.model, `${where}.model`),
    placeholder: input.placeholder,
    staticImage: expectString(input.staticImage, `${where}.staticImage`),
    parts,
    pins: input.pins.map((p, i) => parsePin(p, `${where} pins[${i}]`)),
    sourceUrl: expectNullableString(input.sourceUrl, `${where}.sourceUrl`),
  }
}

/** Parse a set of component JSON modules (keyed by path) and sort them by id. */
export function loadComponents(modules: Record<string, unknown>): ComponentData[] {
  const list = Object.entries(modules).map(([path, data]) => parseComponent(data, path))
  const ids = new Set<string>()
  for (const c of list) {
    if (ids.has(c.id)) fail('components', `duplicate id "${c.id}"`)
    ids.add(c.id)
  }
  return list.sort((a, b) => a.id.localeCompare(b.id))
}

/** Parse projects.json. Projects with no link and no result are still valid data; the UI decides what to show. */
export function parseProjects(input: unknown): Project[] {
  if (!Array.isArray(input)) fail('projects', 'expected an array')
  return input.map((item, i) => {
    const where = `projects[${i}]`
    if (!isObject(item)) fail(where, 'expected an object')
    if (!Array.isArray(item.tags) || !item.tags.every((t) => typeof t === 'string')) {
      fail(where, 'tags must be an array of strings')
    }
    return {
      title: expectString(item.title, `${where}.title`),
      summary: expectString(item.summary, `${where}.summary`),
      link: expectNullableString(item.link, `${where}.link`),
      result: expectNullableString(item.result, `${where}.result`),
      tags: item.tags as string[],
    }
  })
}

const componentModules = import.meta.glob<unknown>('./components/*.json', {
  eager: true,
  import: 'default',
})
const projectModules = import.meta.glob<unknown>('./projects.json', {
  eager: true,
  import: 'default',
})

export const components: ComponentData[] = loadComponents(componentModules)

export const projects: Project[] = parseProjects(projectModules['./projects.json'] ?? [])

export function getComponent(id: string): ComponentData | undefined {
  return components.find((c) => c.id === id)
}
