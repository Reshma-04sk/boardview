'use client'

import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '@/lib/scroll'
import { useUi } from '@/lib/store'

/** A square-wave trace: one pulse per chapter, so the progress bar reads as a clock signal. */
function squareWave(pulses: number, width: number, high: number, low: number) {
  const step = width / pulses
  let d = `M0 ${low}`
  for (let i = 0; i < pulses; i++) {
    const x = i * step
    d += ` L${x + step * 0.15} ${low} L${x + step * 0.15} ${high} L${x + step * 0.6} ${high} L${x + step * 0.6} ${low} L${x + step} ${low}`
  }
  return d
}

/**
 * Scroll progress drawn as a signal on the right edge: the trace draws itself as
 * you scroll, with a copper probe at its head. Vertical, so it never fights the
 * bottom-left HUD or the hero headline.
 */
export function SignalLine() {
  const booted = useUi((s) => s.booted)
  const path = useRef<SVGPathElement>(null)
  const probe = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const p = path.current
    const dot = probe.current
    if (!p || !dot) return
    const length = p.getTotalLength()
    p.style.strokeDasharray = `${length}`
    p.style.strokeDashoffset = `${length}`
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        p.style.strokeDashoffset = `${length * (1 - self.progress)}`
        // The SVG is rotated 90°: a point (x, y) in the 1000×24 box lands at
        // left = 24 − y px, top = x / 1000 of the rail. The probe is an HTML dot so it stays round.
        const pt = p.getPointAtLength(length * self.progress)
        gsap.set(dot, { left: 24 - pt.y, top: `${(pt.x / 1000) * 100}%` })
      },
    })
    return () => st.kill()
  }, [])

  // Drawn horizontally in a 1000×24 box, then rotated to run top-to-bottom.
  const d = squareWave(10, 1000, 4, 20)

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed top-1/2 right-[clamp(0.5rem,1.4vw,1.5rem)] z-30 hidden h-[56vh] w-6 -translate-y-1/2 transition-opacity duration-700 md:block ${
        booted ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <svg
        viewBox="0 0 1000 24"
        preserveAspectRatio="none"
        className="absolute top-0 left-0 h-6 w-[56vh] origin-top-left translate-x-6 rotate-90 overflow-visible"
      >
        <path
          d={d}
          fill="none"
          stroke="var(--color-bone-faint)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <path
          ref={path}
          d={d}
          fill="none"
          stroke="var(--color-copper)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        ref={probe}
        className="absolute size-2 -translate-1/2 rounded-full bg-copper shadow-[0_0_12px_var(--color-copper)]"
        style={{ left: 4, top: 0 }}
      />
    </div>
  )
}
