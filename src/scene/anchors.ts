import { Vector3 } from 'three'

/**
 * World positions of hotspot anchors, keyed by node name. `PiCamera` writes
 * them every frame and `Hotspots` reads them, so neither needs React state.
 */
export const anchors = new Map<string, Vector3>()
