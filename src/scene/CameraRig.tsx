import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Vector3 } from 'three'
import type { SpotLight } from 'three'
import { currentPose, scrollState } from '../lib/scroll'
import { damp } from '../lib/timeline'

/** Camera sway from the pointer, in world units. Kept small: parallax, not orbit. */
const POINTER_SWAY = 0.35
/** Peak rim light intensity (candela) when a pose asks for rim = 1. */
const RIM_PEAK = 36

/**
 * Moves the camera along the keyframed path and adds a little pointer parallax.
 * Also owns the coloured rim light, whose strength is part of each pose.
 */
export function CameraRig({ color }: { color: string }) {
  const rim = useRef<SpotLight>(null)
  const look = useRef(new Vector3())
  const pos = useRef(new Vector3(0, 0.2, 9))
  const sway = useRef({ x: 0, y: 0 })

  useFrame(({ camera, size }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20) // avoid a jump after a tab switch
    const pose = currentPose()

    // Portrait screens: step back so the 2.6-unit board still fits the narrow frustum.
    const aspect = size.width / size.height
    const fit = aspect < 1 ? 1 + (1 - aspect) * 0.9 : 1

    const s = sway.current
    s.x = damp(s.x, scrollState.pointer.x * POINTER_SWAY, 2.5, dt)
    s.y = damp(s.y, -scrollState.pointer.y * POINTER_SWAY * 0.6, 2.5, dt)

    const p = pos.current
    p.set(
      damp(p.x, pose.cam[0] * fit + s.x, 3, dt),
      damp(p.y, pose.cam[1] * fit + s.y, 3, dt),
      damp(p.z, pose.cam[2] * fit, 3, dt),
    )
    camera.position.copy(p)

    const l = look.current
    l.set(
      damp(l.x, pose.look[0], 3, dt),
      damp(l.y, pose.look[1], 3, dt),
      damp(l.z, pose.look[2], 3, dt),
    )
    camera.lookAt(l)

    const light = rim.current
    if (light) {
      light.intensity = damp(light.intensity, RIM_PEAK * pose.rim * scrollState.intro, 3, dt)
    }
  })

  return (
    <spotLight
      ref={rim}
      position={[3.5, 2.5, -4]}
      angle={0.6}
      penumbra={1}
      intensity={0}
      distance={20}
      decay={1.4}
      color={color}
    />
  )
}
