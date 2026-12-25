'use client'

import { useCallback, useEffect, useMemo, useRef } from 'react'
import type { Chapter } from '@/content/chapters'
import { echoMicros, wallDistanceCm } from '@/content/signals'
import { gsap, scrollState } from '@/lib/scroll'
import { Sparkline } from '../ui/Sparkline'
import { ChapterHead } from './ChapterHead'

/** Small random walk, so simulated readings drift like real ones instead of jumping. */
function walker(start: number, step: number, lo: number, hi: number) {
  let v = start
  return () => {
    v = Math.min(hi, Math.max(lo, v + (Math.random() - 0.5) * step))
    return v
  }
}

/**
 * Chapter 04: Senses. Four sensors dock onto the breadboard in the 3D scene; here,
 * one readout per sensor lights up as it arrives. Distance is computed from the
 * wall position the visitor scrolls; the other three are clearly marked simulated.
 */
export function Senses({ chapter }: { chapter: Chapter }) {
  const root = useRef<HTMLElement>(null)
  const temp = useMemo(() => walker(24.3, 0.08, 22, 27), [])
  const hum = useMemo(() => walker(48, 0.4, 40, 60), [])
  const light = useCallback(
    () => 620 + Math.sin(performance.now() / 900) * 180 + (Math.random() - 0.5) * 30,
    [],
  )
  const motion = useCallback(() => (Math.random() < 0.04 ? 1 : 0), [])
  const distance = useCallback(() => wallDistanceCm(scrollState.beat), [])

  // Each card wakes up when its sensor docks (beats from SensesStation's DOCK table),
  // and the live numbers are written straight to the DOM on the GSAP ticker.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const cards = Array.from(el.querySelectorAll<HTMLElement>('[data-arrive]'))
    const out = (k: string) => el.querySelector<HTMLElement>(`[data-v="${k}"]`)!
    const t = out('temp')
    const h = out('hum')
    const d = out('dist')
    const us = out('us')
    const l = out('light')
    const m = out('motion')
    let last = 0
    const tick = () => {
      const b = scrollState.beat
      cards.forEach((c) => (c.dataset.on = b >= Number(c.dataset.arrive) ? '1' : '0'))
      const cm = wallDistanceCm(b)
      d.textContent = cm.toFixed(1)
      us.textContent = Math.round(echoMicros(cm)).toString()
      const now = performance.now()
      if (now - last > 400) {
        last = now
        t.textContent = temp().toFixed(1)
        h.textContent = hum().toFixed(0)
        l.textContent = Math.round(light()).toString()
        m.textContent = motion() ? 'MOTION' : 'CLEAR'
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [temp, hum, light, motion])

  const card =
    'border border-bone-faint p-4 text-bone-dim transition-[color,border-color] duration-700 data-[on=0]:[&_.text-copper]:text-bone-dim data-[on=0]:[&_canvas]:opacity-25 data-[on=1]:border-mask data-[on=1]:text-bone'

  return (
    <section
      ref={root}
      id={chapter.id}
      data-beat={chapter.beat}
      aria-labelledby={`${chapter.id}-title`}
      className="relative h-[400svh]"
    >
      <div className="sticky top-0 flex h-svh items-end pb-12 md:items-center md:pb-0">
        <div className="grid-12 w-full gap-y-6">
          <ChapterHead chapter={chapter} className="col-span-12 md:col-span-4" />
          <div className="col-span-12 grid grid-cols-2 gap-2 self-end md:col-span-4 md:col-start-1 md:row-start-2">
            <article data-arrive="3.0" data-on="0" className={card}>
              <p className="label text-bone-dim">DHT22 · temp / RH</p>
              <p className="mt-2 font-mono text-h3 tabular-nums leading-none">
                <span data-v="temp">24.3</span>
                <span className="text-small text-copper"> °C</span>
              </p>
              <p className="label mt-1 text-bone-dim">
                <span data-v="hum">48</span> %RH
              </p>
              <Sparkline sample={temp} min={22} max={27} className="mt-3 h-8 w-full" />
            </article>
            <article data-arrive="3.28" data-on="0" className={card}>
              <p className="label text-bone-dim">HC-SR04 · distance</p>
              <p className="mt-2 font-mono text-h3 tabular-nums leading-none">
                <span data-v="dist">8.0</span>
                <span className="text-small text-copper"> cm</span>
              </p>
              <p className="label mt-1 text-bone-dim">
                echo <span data-v="us">464</span> <span className="normal-case">µs</span> ÷ 58
              </p>
              <Sparkline
                sample={distance}
                min={0}
                max={45}
                color="#e0874b"
                className="mt-3 h-8 w-full"
              />
            </article>
            <article data-arrive="3.2" data-on="0" className={card}>
              <p className="label text-bone-dim">HC-SR501 · PIR</p>
              <p className="mt-2 font-mono text-lead tabular-nums leading-none" data-v="motion">
                CLEAR
              </p>
              <Sparkline sample={motion} min={-0.2} max={1.2} className="mt-3 h-8 w-full" />
            </article>
            <article data-arrive="3.13" data-on="0" className={card}>
              <p className="label text-bone-dim">LDR · light (A0)</p>
              <p className="mt-2 font-mono text-h3 tabular-nums leading-none" data-v="light">
                620
              </p>
              <p className="label mt-1 text-bone-dim">of 1023</p>
              <Sparkline sample={light} min={300} max={950} className="mt-3 h-8 w-full" />
            </article>
            <p className="col-span-2 text-[0.6875rem] text-bone-dim">
              Distance is computed from the wall you move by scrolling. Temperature, humidity, light
              and motion are simulated.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
