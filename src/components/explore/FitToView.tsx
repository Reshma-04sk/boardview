'use client'

import { useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { Box3, PerspectiveCamera, Sphere } from 'three'
import type { Group } from 'three'

/**
 * Scales its children so their bounding sphere fills the camera's view.
 * Parts range from a 6 mm button to a 165 mm breadboard; every tile should
 * still read at a glance. Measured once, after the model mounts.
 */
export function FitToView({
  children,
  margin = 1.2,
}: {
  children: React.ReactNode
  margin?: number
}) {
  const group = useRef<Group>(null)
  const camera = useThree((s) => s.camera)

  useLayoutEffect(() => {
    const g = group.current
    if (!g || !(camera instanceof PerspectiveCamera)) return
    g.scale.setScalar(1)
    g.updateMatrixWorld(true)
    const sphere = new Box3().setFromObject(g).getBoundingSphere(new Sphere())
    if (!isFinite(sphere.radius) || sphere.radius === 0) return
    const distance = camera.position.length()
    const fit = distance * Math.tan((camera.fov * Math.PI) / 360)
    g.scale.setScalar(fit / (sphere.radius * margin))
  })

  return <group ref={group}>{children}</group>
}
