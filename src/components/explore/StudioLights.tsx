'use client'

import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { PMREMGenerator } from 'three'
import type { Texture, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

let shared: Texture | null = null

/** One prefiltered studio environment per renderer, shared by every preview scene. */
function studioEnv(gl: WebGLRenderer): Texture {
  if (!shared) {
    const pmrem = new PMREMGenerator(gl)
    shared = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()
  }
  return shared
}

/**
 * Lighting for part previews and the inspect view: the shared environment for
 * reflections, a cool key, a copper rim. Cheap enough to repeat in every View.
 */
export function StudioLights({ intensity = 1 }: { intensity?: number }) {
  // Read the scene through get() inside the effect: R3F owns these objects, React doesn't.
  const get = useThree((s) => s.get)
  useEffect(() => {
    const { gl, scene } = get()
    scene.environment = studioEnv(gl)
    scene.environmentIntensity = 0.55 * intensity
  }, [get, intensity])
  return (
    <>
      <directionalLight position={[-3, 5, 4]} intensity={2 * intensity} color="#f1efe8" />
      <directionalLight position={[4, 1, -4]} intensity={1.6 * intensity} color="#e0874b" />
      <ambientLight intensity={0.1} />
    </>
  )
}
