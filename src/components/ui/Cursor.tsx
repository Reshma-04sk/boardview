'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/scroll'
import { hasFinePointer, prefersReducedMotion } from '@/lib/motion'
import { useUi } from '@/lib/store'

/**
 * Crosshair cursor. Over links and buttons the ring grows; over a 3D part it
 * becomes a bracketed reticle with the part's name (set by the stage through
 * the UI store). Mouse only; touch and reduced motion keep the system cursor.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const part = useUi((s) => s.hoverPart)

  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return
    const el = root.current!
    const r = ring.current!
    document.documentElement.classList.add('has-cursor')
    el.style.display = 'block'

    const x = gsap.quickTo(el, 'x', { duration: 0.08, ease: 'power3' })
    const y = gsap.quickTo(el, 'y', { duration: 0.08, ease: 'power3' })
    const rx = gsap.quickTo(r, 'x', { duration: 0.35, ease: 'power3' })
    const ry = gsap.quickTo(r, 'y', { duration: 0.35, ease: 'power3' })

    const move = (e: PointerEvent) => {
      x(e.clientX)
      y(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
      const target = e.target as Element | null
      r.classList.toggle('is-link', Boolean(target?.closest('a, button')))
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  return (
    <>
      {/* Lagging ring / reticle */}
      <div
        ref={ring}
        aria-hidden="true"
        className={`cursor-ring pointer-events-none fixed top-0 left-0 z-[90] hidden md:block ${part ? 'is-part' : ''}`}
      >
        <span className="cursor-ring__box" />
        <span className="label cursor-ring__label">{part}</span>
      </div>
      {/* Crosshair */}
      <div
        ref={root}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[91] hidden mix-blend-difference"
      >
        <span className="absolute -left-2 h-px w-4 bg-bone" />
        <span className="absolute -top-2 h-4 w-px bg-bone" />
      </div>
    </>
  )
}
