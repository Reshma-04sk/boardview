'use client'

import { motion, useAnimate } from 'framer-motion'
import { useEffect } from 'react'
import { jumpToId } from '@/lib/scroll'
import { setUi, useUi } from '@/lib/store'

const QUART = [0.76, 0, 0.24, 1] as const

/**
 * Page-transition curtain. When `transitionTo` is set it wipes up over the
 * page, jumps the scroll instantly while covered, closes the menu, and wipes
 * away. A copper line rides the leading edge like a scope trace.
 */
export function Curtain() {
  const target = useUi((s) => s.transitionTo)
  const [scope, animate] = useAnimate()

  useEffect(() => {
    if (!target) return
    let cancelled = false
    const run = async () => {
      await animate(scope.current, { clipPath: 'inset(0% 0 0 0)' }, { duration: 0.7, ease: QUART })
      if (cancelled) return
      setUi({ menuOpen: false })
      // Wait a frame so the menu's scroll lock is released before jumping.
      await new Promise((r) => requestAnimationFrame(() => r(null)))
      jumpToId(target)
      await animate(
        scope.current,
        { clipPath: 'inset(0 0 100% 0)' },
        { duration: 0.8, ease: QUART, delay: 0.15 },
      )
      await animate(scope.current, { clipPath: 'inset(100% 0 0 0)' }, { duration: 0 })
      setUi({ transitionTo: null })
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [target, animate, scope])

  return (
    <motion.div
      ref={scope}
      aria-hidden="true"
      className="blueprint pointer-events-none fixed inset-0 z-[60] bg-void"
      style={{ clipPath: 'inset(100% 0 0 0)' }}
    >
      <div className="absolute inset-x-0 top-1/2 h-px bg-copper shadow-[0_0_24px_var(--color-copper)]" />
      <p className="label absolute bottom-8 left-1/2 -translate-x-1/2 text-bone-dim">
        Routing signal
      </p>
    </motion.div>
  )
}
