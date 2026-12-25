'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { SplitText } from 'gsap/SplitText'
import type { Chapter } from '@/content/chapters'
import { gsap, scrollToId } from '@/lib/scroll'
import { hasFinePointer, prefersReducedMotion } from '@/lib/motion'
import { click } from '@/lib/sound'
import { useUi } from '@/lib/store'
import { parts } from '@/content/registry'
import { useGsap } from '@/lib/useGsap'
import { Magnetic } from '../ui/Magnetic'
import { Scramble } from '../ui/Scramble'

gsap.registerPlugin(SplitText)

/** Radius (px) inside which headline letters lean away from the pointer, and how far. */
const REPEL_RADIUS = 220
const REPEL_PX = 14

/**
 * Chapter 01. The board floats in the void (drawn by the stage); the DOM adds
 * a giant kinetic headline, the brief, and the CTA. Letters rise in after the
 * boot sequence, lean away from the pointer, and peel off as you scroll on.
 */
export function Hero({ chapter }: { chapter: Chapter }) {
  const root = useRef<HTMLElement>(null)
  const booted = useUi((s) => s.booted)

  useGsap(root, () => {
    const reduced = prefersReducedMotion()
    if (!booted) return
    if (reduced) {
      gsap.set('.hero-reveal, .hero-title', { autoAlpha: 1 })
      return
    }

    const split = SplitText.create('.hero-title', {
      type: 'chars',
      mask: 'chars',
      charsClass: 'hero-char',
    })
    gsap.set('.hero-title', { autoAlpha: 1 })

    // Entry: letters rise from their masks, then the supporting copy settles in.
    gsap
      .timeline({ defaults: { ease: 'expo.out' } })
      .from(split.chars, { yPercent: 115, duration: 1.4, stagger: 0.045 })
      .fromTo(
        '.hero-reveal',
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.06 },
        0.45,
      )

    // Exit, scrubbed: letters drop back into their masks one by one, from the right.
    // Start values are explicit: read from the page, they could be caught mid-entry, and
    // scrolling back to the top would then restore a half-hidden headline.
    gsap.fromTo(
      split.chars,
      { yPercent: 0 },
      {
        yPercent: 115,
        immediateRender: false,
        ease: 'power2.in',
        stagger: { each: 0.06, from: 'end' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom 35%', scrub: 0.6 },
      },
    )
    gsap.fromTo(
      '.hero-reveal',
      { autoAlpha: 1, y: 0 },
      {
        autoAlpha: 0,
        y: -40,
        immediateRender: false,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: '10% top', end: '60% top', scrub: true },
      },
    )

    // Magnetic type: each letter is pushed away from the pointer and springs back.
    if (!hasFinePointer()) return () => split.revert()
    const chars = split.chars as HTMLElement[]
    const movers = chars.map((c) => ({
      el: c,
      x: gsap.quickTo(c, 'x', { duration: 0.6, ease: 'expo.out' }),
      y: gsap.quickTo(c, 'y', { duration: 0.6, ease: 'expo.out' }),
    }))
    const onMove = (e: PointerEvent) => {
      for (const m of movers) {
        const r = m.el.getBoundingClientRect()
        const dx = r.left + r.width / 2 - e.clientX
        const dy = r.top + r.height / 2 - e.clientY
        const dist = Math.hypot(dx, dy)
        const f = dist < REPEL_RADIUS ? (1 - dist / REPEL_RADIUS) ** 2 : 0
        m.x((dx / (dist || 1)) * f * REPEL_PX)
        m.y((dy / (dist || 1)) * f * REPEL_PX)
      }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      split.revert()
    }
  }, [booted])

  return (
    <section
      ref={root}
      id={chapter.id}
      data-beat={chapter.beat}
      aria-labelledby="hero-title"
      className="relative flex min-h-svh flex-col justify-between pt-24 pb-[clamp(1.5rem,4vh,3rem)]"
    >
      {/* Top band: micro-UI labels, like a lab instrument's front panel. */}
      <div className="grid-12 hero-reveal invisible max-md:hidden">
        <p className="label col-span-6 text-bone-dim md:col-span-3">
          Hardware Explorer
          <br />
          <span className="text-bone">Build log / rev 1.0</span>
        </p>
        <p className="label col-span-6 text-right text-bone-dim md:col-span-3 md:col-start-10">
          Subject
          <br />
          <span className="text-bone">Raspberry Pi Zero</span>
        </p>
      </div>

      <div className="grid-12 items-end gap-y-10 max-md:mt-auto">
        {/* Spec column, left: what is floating on screen. */}
        <dl className="label hero-reveal invisible col-span-12 hidden grid-cols-[6rem_1fr] gap-y-1.5 text-bone-dim md:col-span-3 md:grid md:self-end">
          <dt>SoC</dt>
          <dd className="text-bone">BCM2835</dd>
          <dt>CPU</dt>
          <dd className="text-bone">1 GHz, 1 core</dd>
          <dt>RAM</dt>
          <dd className="text-bone">512 MB</dd>
          <dt>Board</dt>
          <dd className="text-bone">65 × 30 mm</dd>
        </dl>

        {/* Brief and CTA, right: columns 9–12. */}
        <div className="col-span-12 md:col-span-4 md:col-start-9">
          <p className="hero-reveal invisible text-lead leading-snug text-bone">{chapter.line}</p>
          <p className="hero-reveal invisible mt-4 text-small leading-relaxed text-bone-dim">
            Scroll to assemble a working IoT system from bare silicon: four brains, four senses,
            three actuators and five radios, wired up one chapter at a time.
          </p>
          <div className="hero-reveal invisible mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Magnetic>
              <a
                href="#brains"
                className="label group inline-flex items-center gap-4 rounded-full border border-copper px-6 py-4 text-bone transition-colors duration-200 hover:bg-copper hover:text-void"
                onPointerEnter={() => click(0.5)}
                onClick={(e) => {
                  e.preventDefault()
                  click()
                  scrollToId('brains')
                }}
              >
                <Scramble text="Start the build" />
                <span aria-hidden="true" className="relative block h-px w-8 bg-current">
                  <span className="absolute -top-[3px] right-0 block size-[7px] rotate-45 border-t border-r border-current" />
                </span>
              </a>
            </Magnetic>
            <Link
              href="/explore"
              className="label text-bone-dim underline decoration-bone-faint underline-offset-8 transition-colors hover:text-copper"
              onPointerEnter={() => click(0.4)}
            >
              <Scramble text={`Or explore ${parts.length} parts`} />
            </Link>
          </div>
        </div>
      </div>

      {/* The headline: full width, bottom-anchored. */}
      <h1
        id="hero-title"
        className="hero-title display invisible mt-10 px-[clamp(1rem,2.6vw,2.5rem)] text-[clamp(4rem,15.5vw,17rem)] leading-[0.8] whitespace-nowrap"
      >
        Silicon
      </h1>
    </section>
  )
}
