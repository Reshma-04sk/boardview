'use client'

import { useRef } from 'react'
import { hasFinePointer, prefersReducedMotion } from '@/lib/motion'

/**
 * Hover tilt for bento cards: up to 4° toward the pointer, eased back on leave.
 * Fine pointers only, and never with reduced motion.
 */
export function TiltCard({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  const el = useRef<HTMLDivElement>(null)

  const move = (e: React.PointerEvent) => {
    const node = el.current
    if (!node || e.pointerType !== 'mouse' || !hasFinePointer() || prefersReducedMotion()) return
    const r = node.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    node.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`
    node.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`)
    node.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`)
  }
  const leave = () => {
    if (el.current) el.current.style.transform = ''
  }

  return (
    <div
      ref={el}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`tilt-card transition-transform duration-200 ease-out ${className}`}
    >
      {children}
    </div>
  )
}
