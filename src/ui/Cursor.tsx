import { useEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'
import { hasFinePointer, prefersReducedMotion } from '../lib/motion'

/**
 * Custom cursor (a dot plus a lagging ring) and magnetic buttons. Only on
 * mouse-like pointers; touch screens and reduced-motion users keep the
 * normal cursor. Elements with `data-magnetic` pull toward the pointer.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return
    document.documentElement.classList.add('has-cursor')

    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.1, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' })

    const move = (e: PointerEvent) => {
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
      const hover = (e.target as Element | null)?.closest('a, button')
      ring.current?.classList.toggle('is-hover', Boolean(hover))
    }
    window.addEventListener('pointermove', move, { passive: true })

    // Magnetic pull: the element moves a fraction of the pointer's offset from its centre.
    const magnets = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic]'))
    const offs = magnets.map((el) => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
      const my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect()
        mx((e.clientX - (r.left + r.width / 2)) * 0.35)
        my((e.clientY - (r.top + r.height / 2)) * 0.35)
      }
      const onLeave = () => {
        mx(0)
        my(0)
      }
      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerleave', onLeave)
      return () => {
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerleave', onLeave)
      }
    })

    return () => {
      window.removeEventListener('pointermove', move)
      offs.forEach((off) => off())
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  return (
    <>
      <div ref={ring} className="cursor cursor--ring" aria-hidden="true" />
      <div ref={dot} className="cursor cursor--dot" aria-hidden="true" />
    </>
  )
}
