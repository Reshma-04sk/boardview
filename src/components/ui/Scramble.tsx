'use client'

import { useCallback, useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/motion'

const GLYPHS = '01<>/\\_-=+*#%$&'

/**
 * Text that decodes itself: on hover (and when `text` changes) each character
 * cycles through glyphs and settles left to right. The real text is always in
 * the accessibility tree via aria-label, so screen readers never hear the noise.
 */
export function Scramble({
  text,
  className,
  trigger = 'hover',
  duration = 420,
}: {
  text: string
  className?: string
  trigger?: 'hover' | 'mount' | 'change'
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const frame = useRef(0)

  const run = useCallback(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) {
      if (el) el.textContent = text
      return
    }
    cancelAnimationFrame(frame.current)
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      // Characters lock in from the left; the unlocked tail keeps flickering.
      const locked = Math.floor(t * text.length)
      let out = text.slice(0, locked)
      for (let i = locked; i < text.length; i++) {
        out += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0]
      }
      el.textContent = out
      if (t < 1) frame.current = requestAnimationFrame(tick)
      else el.textContent = text
    }
    frame.current = requestAnimationFrame(tick)
  }, [text, duration])

  useEffect(() => {
    if (trigger === 'mount' || trigger === 'change') run()
    else if (ref.current) ref.current.textContent = text
    return () => cancelAnimationFrame(frame.current)
  }, [run, trigger, text])

  return (
    <span
      ref={ref}
      className={className}
      aria-label={text}
      onPointerEnter={trigger === 'hover' ? run : undefined}
      onFocus={trigger === 'hover' ? run : undefined}
    >
      {text}
    </span>
  )
}
