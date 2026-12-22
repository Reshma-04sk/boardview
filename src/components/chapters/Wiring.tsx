'use client'

import { useEffect, useRef } from 'react'
import type { Chapter } from '@/content/chapters'
import { currentOn, wireDrawn } from '@/content/signals'
import { WIRES } from '@/content/wiring'
import { gsap, scrollState } from '@/lib/scroll'
import { setUi, useUi } from '@/lib/store'
import { ChapterHead } from './ChapterHead'

/**
 * Chapter 06: Wiring. The 3D bench lays the jumpers down in netlist order; this
 * netlist ticks off each one as it lands, then reports the circuit closed.
 * Hovering a row lights the wire in 3D, and hovering a wire lights its row.
 */
export function Wiring({ chapter }: { chapter: Chapter }) {
  const root = useRef<HTMLElement>(null)
  const hoverNet = useUi((s) => s.hoverNet)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const rows = Array.from(el.querySelectorAll<HTMLElement>('[data-wire]'))
    const status = el.querySelector<HTMLElement>('[data-v="status"]')!
    const tick = () => {
      const b = scrollState.beat
      if (b < 4.6 || b > 6.2) return
      rows.forEach((r, i) => (r.dataset.on = wireDrawn(b, i) >= 1 ? '1' : '0'))
      const closed = currentOn(b, WIRES.length)
      const text = closed ? 'CLOSED · CURRENT FLOWING' : 'OPEN'
      if (status.textContent !== text) status.textContent = text
      status.dataset.on = closed ? '1' : '0'
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <section
      ref={root}
      id={chapter.id}
      data-beat={chapter.beat}
      aria-labelledby={`${chapter.id}-title`}
      className="relative h-[300svh]"
    >
      <div className="sticky top-0 flex h-svh items-end pb-12 md:items-center md:pb-0">
        <div className="grid-12 w-full gap-y-6">
          <ChapterHead chapter={chapter} className="col-span-12 md:col-span-4" />
          <div className="col-span-12 self-end md:col-span-5 md:col-start-1 md:row-start-2">
            <div className="label flex items-center justify-between border-b border-bone-faint pb-2 text-bone-dim">
              <span>Netlist · HC-SR04 → Uno → Pi Zero</span>
              <span
                data-v="status"
                data-on="0"
                className="text-bone-dim data-[on=1]:text-copper"
                aria-live="polite"
              >
                OPEN
              </span>
            </div>
            <ol className="mt-1">
              {WIRES.map((w) => (
                <li
                  key={w.id}
                  data-wire={w.id}
                  data-on="0"
                  data-hover={hoverNet === w.id ? '1' : '0'}
                  onPointerEnter={() => setUi({ hoverNet: w.id, hoverPart: `${w.from} → ${w.to}` })}
                  onPointerLeave={() => setUi({ hoverNet: null, hoverPart: null })}
                  className="group grid grid-cols-[0.75rem_1fr_auto] items-baseline gap-x-3 border-b border-bone-faint py-2 text-small transition-colors duration-500 data-[hover=1]:bg-bone-faint data-[on=0]:[&_.text-bone]:text-bone-dim data-[on=0]:[&_.text-copper]:text-bone-dim"
                >
                  <span
                    className="inline-block size-2 translate-y-[-1px] rounded-full opacity-40 transition-opacity duration-500 group-data-[on=1]:opacity-100"
                    style={{ background: w.colour, boxShadow: `0 0 0 1px rgb(231 228 218 / 0.2)` }}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="text-bone">{w.from}</span>
                    <span className="text-copper"> → </span>
                    <span className="text-bone">{w.to}</span>
                    <span className="mt-0.5 hidden text-[0.6875rem] text-bone-dim md:block">
                      {w.carries}
                    </span>
                  </span>
                  <span className="label text-bone-dim group-data-[on=1]:text-mask-glow">
                    <span className="group-data-[on=1]:hidden">—</span>
                    <span className="hidden group-data-[on=1]:inline">OK</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-[0.6875rem] leading-relaxed text-bone-dim">
              Echo is a 5 V output: fine on the Uno, but divide it down before a 3.3 V board. Hover
              a wire or a row to trace the net.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
