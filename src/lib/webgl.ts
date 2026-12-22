let cached: boolean | null = null

/** True when the browser can create a WebGL context. The result is cached after the first check. */
export function hasWebGL(): boolean {
  if (cached !== null) return cached
  try {
    const canvas = document.createElement('canvas')
    cached = Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    cached = false
  }
  return cached
}

/**
 * Production renderer setting. three.js checks every shader for errors by
 * asking the driver for compile/link status straight away, which blocks until
 * the GPU process finishes compiling and defeats KHR_parallel_shader_compile.
 * The check stays on in development, where it catches mistakes.
 */
export function tuneRenderer(gl: { debug: { checkShaderErrors: boolean } }) {
  gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'
}
