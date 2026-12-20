import { useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { useGsap } from '../lib/useGsap'

const LABELS = ['Intro', 'Specs', 'Teardown', 'Inside', 'Uses', 'Numbers', 'End']

/** Thin vertical progress rail on the right edge, with a tick per section. */
export function ProgressRail() {
  const root = useRef<HTMLDivElement>(null)

  useGsap(root, () => {
    const fill = gsap.quickSetter('.rail__fill', 'scaleY')
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => fill(self.progress),
    })
  })

  return (
    <div ref={root} className="rail" aria-hidden="true">
      <span className="rail__track">
        <span className="rail__fill" />
      </span>
      <ol>
        {LABELS.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ol>
    </div>
  )
}
