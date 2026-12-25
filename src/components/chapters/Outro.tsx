'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { Chapter } from '@/content/chapters'
import { profile } from '@/content/profile'
import { ledLit } from '@/content/signals'
import { prefersReducedMotion } from '@/lib/motion'
import { gsap, scrollState, ScrollTrigger } from '@/lib/scroll'
import { Magnetic } from '../ui/Magnetic'

const RAILS = ['VIN 9 V', '5V', '3V3', 'GND', 'TX/RX', 'SPI', 'I²C', 'PWM']

/** Only links that are set; the GitHub profile always is. */
const LINKS: { label: string; href: string }[] = [
  { label: 'GitHub', href: profile.github },
  ...(profile.repo ? [{ label: 'Source', href: profile.repo }] : []),
  ...(profile.linkedin ? [{ label: 'LinkedIn', href: profile.linkedin }] : []),
  ...(profile.resume ? [{ label: 'Resume', href: profile.resume }] : []),
  ...(profile.email ? [{ label: 'Email', href: `mailto:${profile.email}` }] : []),
]

/**
 * Chapter 10: Power On. The beat stops at 9 when this section reaches the top,
 * so the section publishes its own progress as `scrollState.outro`: the 3D build's
 * LEDs, lamp and camera pull-back read it, and so do the rail indicators here.
 * The only centred layout on the site.
 */
export function Outro({ chapter }: { chapter: Chapter }) {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const reduced = prefersReducedMotion()
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        scrollState.outro = reduced ? (self.progress > 0 ? 1 : 0) : self.progress
      },
      onLeaveBack: () => (scrollState.outro = 0),
    })
    const rails = Array.from(el.querySelectorAll<HTMLElement>('[data-rail]'))
    const status = el.querySelector<HTMLElement>('[data-v="power"]')!
    const tick = () => {
      if (scrollState.beat < 8.5) return
      let lit = 0
      rails.forEach((r, i) => {
        const on = ledLit(scrollState.outro, i, rails.length) >= 1
        r.dataset.on = on ? '1' : '0'
        if (on) lit++
      })
      const text = lit === rails.length ? 'ALL RAILS UP' : lit ? 'POWERING' : 'STANDBY'
      if (status.textContent !== text) status.textContent = text
    }
    gsap.ticker.add(tick)
    return () => {
      st.kill()
      gsap.ticker.remove(tick)
      scrollState.outro = 0
    }
  }, [])

  return (
    <section
      ref={root}
      id={chapter.id}
      data-beat={chapter.beat}
      aria-labelledby={`${chapter.id}-title`}
      className="relative h-[220svh]"
    >
      <div className="sticky top-0 isolate flex h-svh flex-col items-center justify-end pb-[7vh] text-center">
        {/* A soft pool of dark so the copy reads over the lit bench. */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[62%] bg-[radial-gradient(ellipse_55%_70%_at_50%_100%,rgb(7_9_10/0.92),transparent)]"
          aria-hidden="true"
        />
        <p className="label text-copper">Ch {chapter.index}</p>
        <h2 id={`${chapter.id}-title`} className="display mt-3 text-[clamp(2.75rem,7vw,6rem)]">
          {chapter.title}
        </h2>
        <p className="mt-4 max-w-[34ch] px-6 text-lead leading-snug text-bone-dim">
          {chapter.line}
        </p>

        {/* Rail indicators: they light with the LEDs on the 3D breadboard. */}
        <ul className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 px-6" aria-hidden="true">
          {RAILS.map((r) => (
            <li
              key={r}
              data-rail
              data-on="0"
              className="label group flex items-center gap-1.5 text-bone-dim transition-colors duration-300 data-[on=1]:text-bone"
            >
              <span className="size-1.5 rounded-full bg-bone-faint transition-[background-color,box-shadow] duration-300 group-data-[on=1]:bg-copper group-data-[on=1]:shadow-[0_0_8px_#e0874b]" />
              {r}
            </li>
          ))}
        </ul>
        <p className="label mt-3 text-bone-dim" aria-live="polite">
          System:{' '}
          <span data-v="power" className="text-copper">
            STANDBY
          </span>
        </p>

        <div className="mt-8 border-t border-bone-faint px-6 pt-6">
          <p className="label text-bone-dim">Built by</p>
          <a
            href={profile.github}
            className="display mt-2 inline-block text-[clamp(1.5rem,3vw,2.25rem)] normal-case transition-colors duration-150 hover:text-copper"
          >
            @{profile.handle}
          </a>
          <p className="label mt-2 text-bone-dim">{profile.role}</p>
          <ul className="mt-6 flex flex-wrap justify-center gap-3">
            {LINKS.map((l) => (
              <li key={l.label}>
                <Magnetic>
                  <a
                    href={l.href}
                    className="label inline-block border border-bone-faint px-4 py-2.5 text-bone transition-colors duration-150 hover:border-copper hover:text-copper"
                  >
                    {l.label} ↗
                  </a>
                </Magnetic>
              </li>
            ))}
            <li>
              <Link
                href="/explore"
                className="label inline-block border border-copper px-4 py-2.5 text-copper transition-colors duration-150 hover:bg-copper hover:text-void"
              >
                Explore the parts →
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
