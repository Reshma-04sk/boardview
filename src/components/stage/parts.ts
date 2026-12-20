/**
 * Hover labels for named nodes in the Pi Zero GLB (node names from the
 * artist's file, checked with scripts/models.mjs output). Matched by prefix,
 * because repeated parts are numbered (MicroUSB.001_63 and so on).
 */
export const PI_ZERO_PARTS: { prefix: string; label: string }[] = [
  { prefix: 'Processor', label: 'BCM2835 SoC' },
  { prefix: 'GPIO', label: '40-pin GPIO' },
  { prefix: 'SDcardReader', label: 'microSD slot' },
  { prefix: 'MicroUSB', label: 'Micro USB' },
  { prefix: 'MiniHDMI', label: 'Mini HDMI' },
  { prefix: 'TinyThing', label: 'SMD passive' },
  { prefix: 'MetalThing', label: 'Pad' },
  { prefix: 'Base', label: 'PCB' },
]

/** Walk up from a hit mesh to the first node with a known label. */
export function partLabel(
  object: { name: string; parent: unknown } | null,
  table = PI_ZERO_PARTS,
): string | null {
  let o = object as { name: string; parent: unknown } | null
  while (o) {
    const hit = table.find((p) => o!.name.startsWith(p.prefix))
    if (hit) return hit.label
    o = o.parent as typeof o
  }
  return null
}
