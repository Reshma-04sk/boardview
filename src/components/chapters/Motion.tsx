'use client'

import { useEffect, useRef } from 'react'
import type { Chapter } from '@/content/chapters'
import { motorDuty, relayClosed, servoAngle, servoPulseMs } from '@/content/signals'
import { gsap, scrollState } from '@/lib/scroll'
import { ChapterHead } from './ChapterHead'

/** Scope window: 3 PWM periods of 20 ms (50 Hz). */
const PERIOD_MS = 20
const WINDOW_MS = 60

/**
 * Chapter 05: Motion. Scroll is the control signal. The scope draws the 50 Hz
 * PWM the servo would receive for the commanded angle; the pulse widens from
 * 1 ms to 2 ms as the horn sweeps 0–180° in 3D. Then the motor's duty cycle
 * ramps and the relay closes.
 */
export function Motion({ chapter }: { chapter: Chapter }) {
  const root = useRef<HTMLElement>(null)
  const scope = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = root.current
    const c = scope.current
    if (!el || !c) return
    const ctx = c.getContext('2d')!
    const v = (k: string) => el.querySelector<HTMLElement>(`[data-v="${k}"]`)!
    const angleEl = v('angle')
    const pulseEl = v('pulse')
    const dutyEl = v('duty')
    const dutyBar = v('duty-bar')
    const relayEl = v('relay')
    let drift = 0

    const draw = (pulseMs: number) => {
      const { width, height } = c.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio, 2)
      if (c.width !== Math.round(width * dpr)) {
        c.width = Math.round(width * dpr)
        c.height = Math.round(height * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      // Graticule: one division per 5 ms.
      ctx.strokeStyle = 'rgba(31, 90, 64, 0.35)'
      ctx.lineWidth = 1
      for (let ms = 0; ms <= WINDOW_MS; ms += 5) {
        const x = (ms / WINDOW_MS) * width
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
        ctx.stroke()
      }
      const hi = height * 0.22
      const lo = height * 0.82
      ctx.strokeStyle = '#e0874b'
      ctx.lineWidth = 1.6
      ctx.shadowColor = '#e0874b'
      ctx.shadowBlur = 6
      ctx.beginPath()
      // Trace scrolls slowly left like a free-running scope.
      for (let p = -1; p <= WINDOW_MS / PERIOD_MS + 1; p++) {
        const t0 = p * PERIOD_MS - drift
        const x0 = (t0 / WINDOW_MS) * width
        const x1 = ((t0 + pulseMs) / WINDOW_MS) * width
        const x2 = ((t0 + PERIOD_MS) / WINDOW_MS) * width
        if (p === -1) ctx.moveTo(x0, lo)
        ctx.lineTo(x0, lo)
        ctx.lineTo(x0, hi)
        ctx.lineTo(x1, hi)
        ctx.lineTo(x1, lo)
        ctx.lineTo(x2, lo)
      }
      ctx.stroke()
      ctx.shadowBlur = 0
    }

    const tick = (_t: number, deltaMs: number) => {
      const b = scrollState.beat
      if (b < 3.6 || b > 5.4) return // off-screen: skip the work
      const angle = servoAngle(b)
      const pulse = servoPulseMs(angle)
      drift = (drift + deltaMs * 0.004) % PERIOD_MS
      angleEl.textContent = angle.toFixed(0)
      pulseEl.textContent = pulse.toFixed(2)
      const duty = motorDuty(b)
      dutyEl.textContent = Math.round((duty / 255) * 100).toString()
      dutyBar.style.transform = `scaleX(${duty / 255})`
      const closed = relayClosed(b)
      relayEl.textContent = closed ? 'CLOSED · NO–COM' : 'OPEN · NC–COM'
      relayEl.dataset.on = closed ? '1' : '0'
      draw(pulse)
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
          <div className="col-span-12 self-end md:col-span-4 md:col-start-1 md:row-start-2">
            <div className="border border-bone-faint bg-black/40">
              <div className="label flex justify-between border-b border-bone-faint px-3 py-2 text-bone-dim">
                <span>CH1 · servo signal · 5 ms/div</span>
                <span className="text-copper">50 Hz</span>
              </div>
              <canvas
                ref={scope}
                className="block h-28 w-full"
                aria-label="PWM signal driving the servo"
                role="img"
              />
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-small">
              <div className="border-t border-bone-faint pt-2">
                <dt className="label text-bone-dim">SG90 angle</dt>
                <dd className="mt-1 font-mono text-lead tabular-nums">
                  <span data-v="angle">0</span>°
                </dd>
                <dd className="label text-bone-dim">
                  pulse <span data-v="pulse">1.00</span> ms<span className="text-copper">†</span>
                </dd>
              </div>
              <div className="border-t border-bone-faint pt-2">
                <dt className="label text-bone-dim">Motor duty</dt>
                <dd className="mt-1 font-mono text-lead tabular-nums">
                  <span data-v="duty">0</span>%
                </dd>
                <dd className="mt-2 h-1 bg-bone-faint">
                  <span
                    data-v="duty-bar"
                    className="block h-full origin-left scale-x-0 bg-copper"
                  />
                </dd>
              </div>
              <div className="border-t border-bone-faint pt-2">
                <dt className="label text-bone-dim">Relay</dt>
                <dd
                  data-v="relay"
                  data-on="0"
                  className="label mt-2 text-bone-dim data-[on=1]:text-copper"
                >
                  OPEN · NC–COM
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[0.6875rem] text-bone-dim">
              † Assumes the common 1–2 ms ↔ 0–180° mapping; SG90 endpoints vary by unit.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
