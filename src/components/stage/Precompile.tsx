import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { Mesh } from 'three'
import type { Group } from 'three'

/** Frames the mesh count must hold still before compiling (nested Suspense may still be resolving). */
const SETTLE_FRAMES = 6

/**
 * Compiles a station's shaders off the main thread before it is first drawn.
 * WebGL normally compiles and links every new material synchronously on the
 * frame it first renders, which is a long stall on phones (and a hitch when a
 * station appears mid-scroll). `compileAsync` uses KHR_parallel_shader_compile
 * where available. The group stays hidden until its programs are ready.
 */
export function Precompile({
  children,
  onDone,
}: {
  children: React.ReactNode
  onDone?: () => void
}) {
  const group = useRef<Group>(null)
  const { gl, camera, scene } = useThree()
  const state = useRef({
    meshes: -1,
    still: 0,
    phase: 'waiting' as 'waiting' | 'compiling' | 'done',
  })

  useFrame(() => {
    const g = group.current
    const s = state.current
    if (!g || s.phase !== 'waiting') return
    let n = 0
    g.traverse((o) => {
      if (o instanceof Mesh) n++
    })
    s.still = n === s.meshes ? s.still + 1 : 0
    s.meshes = n
    if (n === 0 || s.still < SETTLE_FRAMES) return
    s.phase = 'compiling'
    const finish = () => {
      s.phase = 'done'
      if (group.current) group.current.visible = true
      onDone?.()
    }
    gl.compileAsync(g, camera, scene).then(finish, finish)
  })

  return (
    <group ref={group} visible={false}>
      {children}
    </group>
  )
}
