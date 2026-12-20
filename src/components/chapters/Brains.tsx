'use client'

import { useEffect, useState } from 'react'
import { activeBrain, BRAIN_FIELDS, BRAINS } from '@/content/brains'
import type { Chapter } from '@/content/chapters'
import { gsap, scrollState } from '@/lib/scroll'
import { SplitFlap } from '../ui/SplitFlap'
import { ChapterHead } from './ChapterHead'

/** Software stack per board: an MCU has no OS layer, so that row collapses. */
const STACK = ['Your code', 'Operating system', 'Bootloader / firmware', 'Silicon']

/**
 * Chapter 02: The Brains. Four real boards on a turntable (3D); here, a
 * split-flap spec board flips to whichever board faces the camera, and a
 * software stack shows the MPU/MCU difference: the OS layer is there or it isn't.
 */
export function Brains({ chapter }: { chapter: Chapter }) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const tick = () => {
      const i = activeBrain(scrollState.beat)
      setActive((prev) => (prev === i ? prev : i))
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  const board = BRAINS[active]
  const hasOs = board.values.runs !== 'Bare metal'

  return (
    <section
      id={chapter.id}
      data-beat={chapter.beat}
      aria-labelledby={`${chapter.id}-title`}
      className="relative h-[400svh]"
    >
      <div className="sticky top-0 flex h-svh items-center">
        <div className="grid-12 w-full gap-y-8">
          <div className="col-span-12 md:col-span-5">
            <ChapterHead chapter={chapter} />

            {/* Board index: which of the four is on the turntable's front. */}
            <ol className="mt-8 grid grid-cols-4 gap-2" aria-label="Boards">
              {BRAINS.map((b, i) => (
                <li
                  key={b.id}
                  className={`label border-t pt-2 transition-colors duration-300 ${i === active ? 'border-copper text-bone' : 'border-bone-faint text-bone-dim'}`}
                >
                  <span className="text-copper">{String(i + 1).padStart(2, '0')}</span>
                  <span className="mt-1 block normal-case tracking-normal">
                    {b.name.replace('Raspberry ', '').replace('Arduino ', '')}
                  </span>
                </li>
              ))}
            </ol>

            {/* Split-flap spec board. */}
            <dl className="mt-8 space-y-1.5 text-[0.8125rem]" aria-live="polite">
              <div className="flex items-center justify-between gap-4">
                <dt className="label text-bone-dim">Class</dt>
                <dd>
                  <SplitFlap
                    text={board.kind === 'MPU' ? 'MPU' : 'MCU'}
                    width={3}
                    className="font-mono text-copper"
                  />
                </dd>
              </div>
              {BRAIN_FIELDS.map((f) => (
                <div key={f.key} className="flex items-center justify-between gap-4">
                  <dt className="label text-bone-dim">{f.label}</dt>
                  <dd>
                    <SplitFlap text={board.values[f.key]} width={11} className="font-mono" />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[0.6875rem] text-bone-dim">
              † Not yet checked against the datasheet text.
            </p>
          </div>

          {/* Software stack: MPU vs MCU in one picture. */}
          <div className="col-span-12 self-end md:col-span-3 md:col-start-10">
            <p className="label mb-3 text-bone-dim">Software stack</p>
            <ol className="space-y-1">
              {STACK.map((layer, i) => {
                const collapsed = i === 1 && !hasOs
                return (
                  <li
                    key={layer}
                    className={`label overflow-hidden border px-3 transition-all duration-700 ease-[var(--ease-expo)] ${
                      collapsed
                        ? 'h-0 border-transparent py-0 opacity-0'
                        : 'h-9 border-bone-faint py-2.5 opacity-100'
                    } ${i === 3 ? 'border-mask bg-mask/30 text-bone' : 'text-bone-dim'}`}
                  >
                    {i === 1 ? board.values.runs : layer}
                  </li>
                )
              })}
            </ol>
            <p className="mt-3 text-small leading-relaxed text-bone-dim">
              {hasOs
                ? board.kind === 'MPU'
                  ? 'An MPU runs a full OS: files, processes, networking, Python.'
                  : 'A real-time OS schedules tasks; Wi-Fi runs on one core.'
                : 'An MCU runs your code straight on the silicon. No OS, deterministic timing.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
