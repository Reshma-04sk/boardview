import type { ComponentData } from '../data/types'

interface StaticFallbackProps {
  component: ComponentData
  message?: string
}

/** Still image shown when WebGL is unavailable, the model fails, or the 3D code is still loading. */
export function StaticFallback({
  component,
  message = '3D view is unavailable in this browser. Showing a still image.',
}: StaticFallbackProps) {
  return (
    <figure className="static-fallback">
      <img src={component.staticImage} alt={`${component.name}, static image`} />
      <figcaption>{message}</figcaption>
    </figure>
  )
}
