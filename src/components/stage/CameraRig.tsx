import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { PerspectiveCamera, Vector3 } from 'three'
import { scrollState } from '@/lib/scroll'
import { damp } from '@/lib/timeline'
import { outroPullback, portraitShift, shotAt } from './path'

/** Pointer parallax in world units: enough to feel the depth, never an orbit. */
const SWAY = 0.9

/**
 * Follows the keyframed shot for the current beat, smoothed per frame, plus a
 * little pointer parallax. Portrait screens step back so the subject still fits.
 */
export function CameraRig() {
  const pos = useRef(new Vector3(0, 6, 60))
  const look = useRef(new Vector3())
  const sway = useRef({ x: 0, y: 0 })
  const lift = useRef(0)

  useFrame(({ camera, size }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20) // no lurch after a background tab
    const base = shotAt(scrollState.beat)
    const aspect = size.width / size.height
    const shift = aspect < 1 ? portraitShift(scrollState.beat) : 0
    // Portrait screens step back. Like the outro pull-back, this scales the camera's
    // offset from its target, never its world position: stations sit far from the origin.
    const fit = aspect < 1 ? 1 + (1 - aspect) * 1.1 : 1
    const pull = outroPullback(scrollState.outro) * fit
    const shot = {
      ...base,
      cam: base.cam.map((c, k) => base.look[k] + (c - base.look[k]) * pull) as typeof base.cam,
    }

    const s = sway.current
    s.x = damp(s.x, scrollState.pointer.x * SWAY, 2.2, dt)
    s.y = damp(s.y, -scrollState.pointer.y * SWAY * 0.6, 2.2, dt)

    // λ 3.2: the brief's camera damping. The intro pulls in from further away.
    const intro = 1 - scrollState.intro
    const p = pos.current
    p.set(
      damp(p.x, shot.cam[0] + shift + s.x, 3.2, dt),
      damp(p.y, shot.cam[1] + s.y + intro * 4, 3.2, dt),
      damp(p.z, shot.cam[2] + intro * 18, 3.2, dt),
    )
    camera.position.copy(p)
    const l = look.current
    l.set(
      damp(l.x, shot.look[0] + shift, 3.2, dt),
      damp(l.y, shot.look[1], 3.2, dt),
      damp(l.z, shot.look[2], 3.2, dt),
    )
    camera.lookAt(l)

    // Portrait, after the hero: chapter copy sits at the bottom of the screen, so slide
    // the projection to put the subject in the upper part. (The hero has its own framing.)
    if (camera instanceof PerspectiveCamera) {
      const want = aspect < 1 ? Math.min(1, Math.max(0, (scrollState.beat - 0.6) * 2.5)) : 0
      lift.current = damp(lift.current, want, 3.2, dt)
      if (lift.current > 0.001) {
        camera.setViewOffset(
          size.width,
          size.height,
          0,
          size.height * 0.2 * lift.current,
          size.width,
          size.height,
        )
      } else if (camera.view?.enabled) {
        camera.clearViewOffset()
      }
    }

    if (camera instanceof PerspectiveCamera) {
      const fov = damp(camera.fov, shot.fov, 3.2, dt)
      if (Math.abs(fov - camera.fov) > 1e-3) {
        camera.fov = fov
        camera.updateProjectionMatrix()
      }
    }
  })

  return null
}
