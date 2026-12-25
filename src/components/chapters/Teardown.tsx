'use client'

import { useEffect, useRef } from 'react'
import type { Chapter } from '@/content/chapters'
import { gsap, scrollState } from '@/lib/scroll'
import { click } from '@/lib/sound'
import { setUi, useUi } from '@/lib/store'
import { ChapterHead } from './ChapterHead'

const PARTS = [
  'BCM2835 SoC',
  '40-pin GPIO header',
  'microSD slot',
  'Mini HDMI',
  'Micro USB · OTG / power',
]
const PHASES = [
  { label: 'Scan', from: 2.0, to: 2.3 },
  { label: 'Separate', from: 2.3, to: 2.45 },
  { label: 'Identify', from: 2.45, to: 3 },
]

/**
 * Chapter 03: Teardown. The stage sweeps an x-ray scan across the real Pi Zero,
 * then lifts its parts apart with numbered callouts. This column names the
 * parts, shows which phase is running, and lets the visitor hold x-ray on.
 */
export function Teardown({ chapter }: { chapter: Chapter }) {
  const xray = useUi((s) => s.xray)
  const phases = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const tick = () => {
      const b = scrollState.beat
      phases.current?.querySelectorAll<HTMLElement>('li').forEach((li, i) => {
        const p = PHASES[i]
        li.dataset.on = b >= p.from && b < p.to ? '1' : '0'
      })
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <section
      id={chapter.id}
      data-beat={chapter.beat}
      aria-labelledby={`${chapter.id}-title`}
      className="relative h-[300svh]"
    >
      <div className="sticky top-0 flex h-svh items-end pb-12 md:items-center md:pb-0">
        <div className="grid-12 w-full gap-y-8">
          <ChapterHead chapter={chapter} className="col-span-12 md:col-span-4" />
          <div className="col-span-12 md:col-span-3 md:col-start-10">
            <ol ref={phases} className="flex gap-1" aria-label="Teardown phases">
              {PHASES.map((p, i) => (
                <li
                  key={p.label}
                  data-on="0"
                  className="label flex-1 border-t-2 border-bone-faint pt-2 text-bone-dim transition-colors data-[on=1]:border-copper data-[on=1]:text-bone"
                >
                  {String(i + 1).padStart(2, '0')} {p.label}
                </li>
              ))}
            </ol>
            <ol className="mt-4 space-y-0 md:mt-8">
              {PARTS.map((name, i) => (
                <li
                  key={name}
                  className="flex gap-4 border-b border-bone-faint py-1.5 text-small md:py-2.5"
                >
                  <span className="label text-copper">{String(i + 1).padStart(2, '0')}</span>
                  <span>{name}</span>
                </li>
              ))}
            </ol>
            <button
              type="button"
              aria-pressed={xray}
              onClick={() => {
                click()
                setUi({ xray: !xray })
              }}
              className={`label mt-4 border px-4 py-3 transition-colors duration-200 md:mt-8 ${xray ? 'border-copper bg-copper text-void' : 'border-bone-faint text-bone hover:border-copper'}`}
            >
              X-ray {xray ? 'on' : 'off'}
            </button>
            <p className="mt-3 text-[0.6875rem] text-bone-dim">
              The wireframe is the real model’s geometry.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
