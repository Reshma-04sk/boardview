'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { Chapter } from '@/content/chapters'
import { FUNDAMENTALS } from '@/content/fundamentals'
import { prefersReducedMotion } from '@/lib/motion'
import { gsap, scrollState } from '@/lib/scroll'
import { ChapterHead } from './ChapterHead'

/** Copies of the card set on the track; three keep the loop seamless on wide screens. */
const COPIES = 3
const DRIFT = 28 // px/s when idle

/**
 * Chapter 08: Fundamentals. An infinite gallery of the six parts every circuit is
 * built from. It drifts on its own, follows the page's scroll velocity (and leans
 * with it), and can be dragged. With reduced motion it is a plain scrollable row.
 */
export function Fundamentals({ chapter }: { chapter: Chapter }) {
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const vp = viewport.current
    const tr = track.current
    if (!vp || !tr || prefersReducedMotion()) return

    let x = 0
    let skew = 0
    let drag: { start: number; x: number; id: number } | null = null
    let dragVelocity = 0
    let lastDragX = 0
    let paused = false

    const period = () => tr.scrollWidth / COPIES

    const tick = (_t: number, deltaMs: number) => {
      const b = scrollState.beat
      if (b < 6.3 || b > 8.2) return
      const dt = Math.min(deltaMs, 50) / 1000
      // Scroll velocity (px/s) pushes the track; dragging owns it outright.
      const v = scrollState.velocity
      if (!drag) {
        const push = paused ? 0 : DRIFT + v * 0.35 + dragVelocity
        x -= push * dt
        dragVelocity *= Math.exp(-3 * dt)
      }
      const p = period()
      if (p > 0) x = (((x % p) + p) % p) - p // keep x in [-p, 0)
      const targetSkew = Math.max(-8, Math.min(8, -v * 0.004))
      skew += (targetSkew - skew) * (1 - Math.exp(-8 * dt))
      tr.style.transform = `translate3d(${x}px,0,0) skewX(${skew.toFixed(2)}deg)`
    }

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      drag = { start: e.clientX, x, id: e.pointerId }
      lastDragX = e.clientX
      dragVelocity = 0
      vp.setPointerCapture(e.pointerId)
      vp.dataset.dragging = '1'
    }
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      x = drag.x + (e.clientX - drag.start)
      dragVelocity = -(e.clientX - lastDragX) * 30
      lastDragX = e.clientX
    }
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      // A drag longer than a few px is not a click on the card link underneath.
      if (Math.abs(e.clientX - drag.start) > 6) {
        vp.addEventListener('click', (c) => c.preventDefault(), { capture: true, once: true })
      }
      drag = null
      delete vp.dataset.dragging
    }
    // Keyboard: pause the drift and bring the focused card into view.
    const focus = (e: FocusEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('[data-card]')
      if (!card) return
      paused = true
      x = -(card.offsetLeft - vp.clientWidth / 2 + card.offsetWidth / 2)
    }
    const blur = () => (paused = false)
    const enter = () => (paused = true)
    const leave = () => (paused = false)

    gsap.ticker.add(tick)
    vp.addEventListener('pointerdown', down)
    vp.addEventListener('pointermove', move)
    vp.addEventListener('pointerup', up)
    vp.addEventListener('pointercancel', up)
    vp.addEventListener('focusin', focus)
    vp.addEventListener('focusout', blur)
    vp.addEventListener('pointerenter', enter)
    vp.addEventListener('pointerleave', leave)
    return () => {
      gsap.ticker.remove(tick)
      vp.removeEventListener('pointerdown', down)
      vp.removeEventListener('pointermove', move)
      vp.removeEventListener('pointerup', up)
      vp.removeEventListener('pointercancel', up)
      vp.removeEventListener('focusin', focus)
      vp.removeEventListener('focusout', blur)
      vp.removeEventListener('pointerenter', enter)
      vp.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <section
      id={chapter.id}
      data-beat={chapter.beat}
      aria-labelledby={`${chapter.id}-title`}
      className="relative h-[200svh]"
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center gap-10">
        <div className="grid-12">
          <ChapterHead chapter={chapter} className="col-span-12 md:col-span-6" />
          <p className="label col-span-12 self-end text-bone-dim md:col-span-3 md:col-start-10">
            Drag, or scroll. <span className="text-copper">↔</span>
          </p>
        </div>
        <div
          ref={viewport}
          className="touch-pan-y overflow-hidden select-none data-[dragging]:cursor-grabbing motion-reduce:overflow-x-auto"
          role="region"
          aria-label="Fundamental components"
        >
          <div
            ref={track}
            className="flex w-max gap-3 pl-[clamp(1.25rem,3.2vw,3rem)] will-change-transform"
          >
            {Array.from({ length: COPIES }, (_, copy) =>
              FUNDAMENTALS.map((f) => (
                <article
                  key={`${copy}-${f.name}`}
                  data-card
                  aria-hidden={copy > 0 ? true : undefined}
                  className="group relative flex w-[min(78vw,20rem)] shrink-0 flex-col border border-bone-faint bg-void/80 p-5 backdrop-blur-sm transition-colors duration-200 hover:border-copper/60"
                >
                  <div className="label flex justify-between text-bone-dim">
                    <span>
                      <span className="text-copper">{f.designator}</span> · {f.name}
                    </span>
                    <span>
                      {String(FUNDAMENTALS.indexOf(f) + 1).padStart(2, '0')}/
                      {String(FUNDAMENTALS.length).padStart(2, '0')}
                    </span>
                  </div>
                  <svg
                    viewBox="-6 -6 132 72"
                    className="blueprint mt-5 h-32 w-full border border-mask/40"
                    aria-hidden="true"
                  >
                    <path
                      d={f.symbol}
                      fill="none"
                      stroke="#e7e4da"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                    {f.mark && (
                      <text
                        x={60}
                        y={f.mark === '7805' ? 32 : 34}
                        textAnchor="middle"
                        fill="#e0874b"
                        fontSize={11}
                        fontFamily="var(--font-mono)"
                      >
                        {f.mark}
                      </text>
                    )}
                  </svg>
                  <p className="mt-5 font-mono text-lead text-copper">{f.law}</p>
                  <p className="mt-2 text-small leading-relaxed text-bone-dim">{f.line}</p>
                  {f.id ? (
                    <Link
                      href={`/explore/${f.id}`}
                      tabIndex={copy > 0 ? -1 : undefined}
                      draggable={false}
                      className="label mt-auto pt-5 text-bone after:absolute after:inset-0 hover:text-copper"
                    >
                      Inspect in 3D →
                    </Link>
                  ) : (
                    <p className="label mt-auto pt-5 text-bone-dim">Theory only</p>
                  )}
                </article>
              )),
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
