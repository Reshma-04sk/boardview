'use client'

import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useRef } from 'react'
import { hasFinePointer, prefersReducedMotion } from '@/lib/motion'

/** Pull strength from the brief: the element follows 35% of the pointer's offset. */
const PULL = 0.35

/**
 * Wraps a control so it leans toward the pointer and springs back elastically
 * when the pointer leaves. Mouse only; touch and reduced motion get a static control.
 */
export function Magnetic({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 14, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 220, damping: 14, mass: 0.6 })

  const onMove = (e: React.PointerEvent) => {
    if (!hasFinePointer() || prefersReducedMotion() || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * PULL)
    y.set((e.clientY - (r.top + r.height / 2)) * PULL)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x: sx, y: sy, display: 'inline-block' }}
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      {children}
    </motion.div>
  )
}
