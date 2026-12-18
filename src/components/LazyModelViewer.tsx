import { lazy, Suspense, useRef } from 'react'
import { useDeferred } from '../lib/useDeferred'
import type { ModelViewerProps } from './ModelViewer'
import { StaticFallback } from './StaticFallback'

// three.js and react-three-fiber load in their own chunk, so the first paint does not wait for them.
const ModelViewer = lazy(() =>
  import('./ModelViewer').then((module) => ({ default: module.ModelViewer })),
)

interface LazyModelViewerProps extends ModelViewerProps {
  /** 'visible' loads 3D when scrolled near; 'idle' loads after the page has finished loading. */
  defer: 'visible' | 'idle'
}

export function LazyModelViewer({ defer, ...props }: LazyModelViewerProps) {
  const slotRef = useRef<HTMLDivElement>(null)
  const ready = useDeferred(slotRef, defer)

  return (
    <div ref={slotRef} className="viewer-slot">
      {ready ? (
        <Suspense
          fallback={<StaticFallback component={props.component} message="Loading the 3D view…" />}
        >
          <ModelViewer {...props} />
        </Suspense>
      ) : (
        <StaticFallback component={props.component} message="Loading the 3D view…" />
      )}
    </div>
  )
}
