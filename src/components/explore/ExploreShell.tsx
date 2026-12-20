'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { setUi } from '@/lib/store'
import { Credits } from '../Credits'
import { Cursor } from '../ui/Cursor'
import { Library } from './Library'

/** Header, cursor and grain shared by /explore and /explore/compare. */
export function ExploreFrame({
  active,
  children,
}: {
  active: 'explore' | 'compare'
  children: React.ReactNode
}) {
  useEffect(() => setUi({ booted: true }), [])
  const link = (key: 'explore' | 'compare') =>
    key === active ? 'text-copper' : 'text-bone-dim hover:text-bone'
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-void via-void/80 to-transparent">
        <nav aria-label="Main" className="grid-12 items-center py-5">
          <Link
            href="/"
            className="col-span-6 flex items-baseline gap-1 md:col-span-3"
            aria-label="SILICON, the story"
          >
            <span className="display text-[1.05rem]">Silicon</span>
            <span className="display text-[1.05rem] text-copper">/</span>
          </Link>
          <ul className="label col-span-6 flex justify-end gap-6 md:col-span-9">
            <li>
              <Link href="/" className="text-bone-dim hover:text-bone">
                Story
              </Link>
            </li>
            <li>
              <Link
                href="/explore"
                aria-current={active === 'explore' ? 'page' : undefined}
                className={link('explore')}
              >
                Explore
              </Link>
            </li>
            <li>
              <Link
                href="/explore/compare"
                aria-current={active === 'compare' ? 'page' : undefined}
                className={link('compare')}
              >
                Compare
              </Link>
            </li>
          </ul>
        </nav>
      </header>
      <main id="main" className="relative z-10">
        {children}
      </main>
      <Credits />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  )
}

/**
 * /explore: the parts library. Native scrolling (no story beats here), the same
 * cursor, grain and type as the story, and a simple header back to it.
 */
export function ExploreShell() {
  return (
    <ExploreFrame active="explore">
      <Library />
    </ExploreFrame>
  )
}
