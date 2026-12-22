'use client'

import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '@/lib/motion'

const CHARSET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.+-/†'

/**
 * Split-flap display (the departures-board effect). When `text` changes, every
 * tile flips through the character set until it lands on its new character,
 * staggered left to right. Width is fixed to `width` tiles so the row never jumps.
 */
export function SplitFlap({
  text,
  width,
  className = '',
}: {
  text: string
  width: number
  className?: string
}) {
  const target = text.toUpperCase().padEnd(width, ' ').slice(0, width)
  const [shown, setShown] = useState(target)
  const frame = useRef(0)

  useEffect(() => {
    if (prefersReducedMotion()) {
      // Land instantly, but from a frame callback rather than synchronously in the effect.
      frame.current = requestAnimationFrame(() => setShown(target))
      return () => cancelAnimationFrame(frame.current)
    }
    const start = performance.now()
    // Each tile starts a few characters before its goal (4–7 flips), like a real board
    // that only has to turn a handful of leaves.
    let current = target
      .split('')
      .map((goal, i) =>
        shown[i] === goal
          ? goal
          : CHARSET[(CHARSET.indexOf(goal) - (4 + (i % 4)) + CHARSET.length * 2) % CHARSET.length],
      )
      .join('')
    const tick = (now: number) => {
      let done = true
      const next = current.split('').map((c, i) => {
        const goal = target[i]
        if (c === goal) return c
        // Each tile starts flipping 25 ms after its left neighbour, one leaf every 45 ms.
        if (now - start < i * 25) {
          done = false
          return c
        }
        done = false
        const from = CHARSET.indexOf(c)
        return from < 0 ? goal : CHARSET[(from + 1) % CHARSET.length]
      })
      current = next.join('')
      setShown(current)
      if (!done)
        frame.current = window.setTimeout(
          () => requestAnimationFrame(tick),
          45,
        ) as unknown as number
    }
    frame.current = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame.current)
      window.clearTimeout(frame.current)
    }
    // `shown` is read once at the start of each flip run on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])

  return (
    <span className={`inline-flex gap-[2px] ${className}`}>
      {/* Screen readers get the settled value; the flipping tiles are decoration. */}
      <span className="sr-only">{text}</span>
      {shown.split('').map((c, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="relative inline-grid h-[1.6em] w-[1.05em] place-items-center overflow-hidden rounded-[2px] bg-[#101513] text-bone"
        >
          {c === '†' ? <span className="text-copper">†</span> : c}
          <span className="absolute inset-x-0 top-1/2 h-px bg-void/90" />
        </span>
      ))}
    </span>
  )
}
