import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useRef } from 'react'
import type { Group } from 'three'
import { scrollState } from '../lib/scroll'
import { rangeOpacity } from '../lib/timeline'
import { anchors } from './anchors'
import { HOTSPOTS } from './parts'
import type { HotspotSpec } from './parts'

/**
 * Labels pinned to 3D parts with a leader line. Positions come from the
 * `anchors` map that `PiCamera` refreshes every frame, so labels ride along
 * with the exploding parts. Opacity is set on the DOM node directly: no
 * React state changes while scrolling.
 */
export function Hotspots() {
  return (
    <>
      {HOTSPOTS.map((h) => (
        <Hotspot key={h.id} spec={h} />
      ))}
    </>
  )
}

function Hotspot({ spec }: { spec: HotspotSpec }) {
  const group = useRef<Group>(null)
  const label = useRef<HTMLDivElement>(null)

  useFrame(() => {
    const a = anchors.get(spec.node)
    if (a && group.current) group.current.position.copy(a)
    const o = rangeOpacity(scrollState.beat, spec.beats)
    const el = label.current
    if (el) {
      el.style.opacity = String(o)
      el.style.visibility = o > 0.01 ? 'visible' : 'hidden'
      el.style.setProperty('--reveal', String(o))
    }
  })

  return (
    <group ref={group}>
      <Html zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <div ref={label} className={`hotspot hotspot--${spec.side}`} style={{ opacity: 0 }}>
          <span className="hotspot__dot" aria-hidden="true" />
          <span className="hotspot__line" aria-hidden="true" />
          <span className="hotspot__text">
            <span className="hotspot__title">{spec.title}</span>
            <span className="hotspot__detail">{spec.detail}</span>
          </span>
        </div>
      </Html>
    </group>
  )
}
