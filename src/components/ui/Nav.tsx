'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { chapters } from '@/content/chapters'
import { gsap, scrollState } from '@/lib/scroll'
import { click } from '@/lib/sound'
import { setUi, useUi } from '@/lib/store'
import { profile } from '@/content/profile'
import { Scramble } from './Scramble'

/**
 * Minimal sticky nav: logo, the current chapter (decodes when it changes),
 * and the menu button. Hidden until the boot sequence finishes.
 */
export function Nav() {
  const booted = useUi((s) => s.booted)
  const menuOpen = useUi((s) => s.menuOpen)
  const [chapter, setChapter] = useState(0)

  // Poll the beat on the GSAP ticker; only re-render when the chapter actually changes.
  useEffect(() => {
    const tick = () => {
      const i = Math.min(chapters.length - 1, Math.max(0, Math.round(scrollState.beat)))
      setChapter((prev) => (prev === i ? prev : i))
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  const current = chapters[chapter]

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-void via-void/75 to-transparent transition-[opacity,transform] duration-700 ease-[var(--ease-expo)] ${
        booted ? 'opacity-100' : 'pointer-events-none -translate-y-4 opacity-0'
      }`}
    >
      <nav aria-label="Main" className="grid-12 items-center py-5">
        <a
          href="#boot"
          className="col-span-6 flex items-baseline gap-1 md:col-span-3"
          aria-label="SILICON, back to top"
        >
          <span className="display text-[1.05rem] tracking-[-0.02em]">Silicon</span>
          <span className="display text-[1.05rem] text-copper">/</span>
        </a>
        <p className="label hidden text-bone-dim md:col-span-6 md:block" aria-live="polite">
          <span className="text-copper">{current.index}</span>
          <span
            className="mx-3 inline-block h-px w-8 bg-bone-faint align-middle"
            aria-hidden="true"
          />
          <Scramble text={current.title} trigger="change" />
        </p>
        <div className="col-span-6 flex items-center justify-end gap-5 md:col-span-3 md:gap-6">
          <Link
            href="/explore"
            className="label py-2 text-bone-dim transition-colors hover:text-copper"
          >
            <Scramble text="Explore" />
          </Link>
          <a
            href={profile.github}
            className="label hidden py-2 text-bone-dim transition-colors hover:text-copper sm:inline"
          >
            <Scramble text="GitHub" />
            <span aria-hidden="true"> ↗</span>
          </a>
          <button
            type="button"
            className="label group flex items-center gap-3 py-2"
            aria-expanded={menuOpen}
            aria-controls="menu-overlay"
            onClick={() => {
              click()
              setUi({ menuOpen: !menuOpen })
            }}
          >
            <Scramble text={menuOpen ? 'Close' : 'Menu'} />
            <span className="relative block h-2.5 w-6" aria-hidden="true">
              <span
                className={`absolute left-0 h-px w-full bg-bone transition-transform duration-500 ease-[var(--ease-expo)] ${
                  menuOpen ? 'top-1/2 rotate-45' : 'top-0'
                }`}
              />
              <span
                className={`absolute left-0 h-px w-full bg-bone transition-transform duration-500 ease-[var(--ease-expo)] ${
                  menuOpen ? 'top-1/2 -rotate-45' : 'bottom-0'
                }`}
              />
            </span>
          </button>
        </div>
      </nav>
    </header>
  )
}
