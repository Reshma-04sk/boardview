'use client'

import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { chapters } from '@/content/chapters'
import { setScrollLocked } from '@/lib/scroll'
import { click } from '@/lib/sound'
import { setUi, useUi } from '@/lib/store'
import { Scramble } from './Scramble'

const EXPO = [0.16, 1, 0.3, 1] as const

/**
 * Full-screen chapter index in large type. Opening it locks scroll and traps
 * focus; Escape closes it. Choosing a chapter hands over to the curtain, which
 * covers the jump so the camera never visibly teleports.
 */
export function MenuOverlay() {
  const open = useUi((s) => s.menuOpen)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    setScrollLocked(true)
    const previous = document.activeElement as HTMLElement | null
    panel.current?.querySelector<HTMLElement>('a')?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUi({ menuOpen: false })
      if (e.key !== 'Tab' || !panel.current) return
      // Focus trap: wrap Tab and Shift+Tab inside the panel.
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>('a, button'))
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      setScrollLocked(false)
      previous?.focus()
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="menu-overlay"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Chapters"
          className="blueprint fixed inset-0 z-40 overflow-x-hidden overflow-y-auto bg-void/95 pt-24 pb-10 backdrop-blur-sm"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.9, ease: EXPO }}
        >
          <nav aria-label="Chapters" className="grid-12">
            <div className="col-span-12 mb-6 md:col-span-3">
              <p className="label text-bone-dim">Index / 10 chapters</p>
              <Link
                href="/explore"
                onClick={() => setUi({ menuOpen: false })}
                className="label mt-6 inline-block border border-copper px-4 py-3 text-bone transition-colors hover:bg-copper hover:text-void"
              >
                Parts library →
              </Link>
            </div>
            <ol className="col-span-12 md:col-span-9">
              {chapters.map((c, i) => (
                <motion.li
                  key={c.id}
                  className="border-b border-bone-faint"
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 1, ease: EXPO, delay: 0.25 + i * 0.04 }}
                >
                  <a
                    href={`#${c.id}`}
                    className="group grid grid-cols-[3.5rem_1fr] items-baseline gap-x-4 py-2.5 md:grid-cols-[4.5rem_1fr_16rem]"
                    onPointerEnter={() => click(0.4)}
                    onClick={(e) => {
                      e.preventDefault()
                      click()
                      setUi({ transitionTo: c.id })
                    }}
                  >
                    <span className="label text-copper">{c.index}</span>
                    <span className="display text-[clamp(1.6rem,4.4vw,4rem)] whitespace-nowrap transition-colors duration-200 group-hover:text-copper group-focus-visible:text-copper">
                      <Scramble text={c.title} />
                    </span>
                    <span className="hidden text-small text-bone-dim md:block">{c.line}</span>
                  </a>
                </motion.li>
              ))}
            </ol>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
