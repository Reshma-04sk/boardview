'use client'

import { useEffect, useRef, useState } from 'react'
import type { Chapter } from '@/content/chapters'
import { GATEWAY, RADIOS } from '@/content/radios'
import { activeRadio } from '@/content/signals'
import { gsap, scrollState } from '@/lib/scroll'
import { ChapterHead } from './ChapterHead'

/** Spectrum chart: log-frequency axis from 10 MHz to 3 GHz. */
const F_MIN = 10
const F_MAX = 3000
const W = 100 // percent units for x
/** x in percent, rounded so the server and the browser print the same numbers. */
const xOf = (mhz: number) =>
  Math.round(
    ((Math.log10(mhz) - Math.log10(F_MIN)) / (Math.log10(F_MAX) - Math.log10(F_MIN))) * W * 100,
  ) / 100

/** Marks grouped by band; the 2.4 GHz band is shared by three radios (that is the point). */
const BANDS = [
  { key: '13.56', label: '13.56 MHz', mhz: 13.56, names: ['RC522'], members: ['rc522'] },
  { key: '433', label: '433 MHz', mhz: 433, names: ['SX1278'], members: ['lora-sx1278'] },
  { key: 'l1', label: '1575 MHz', mhz: 1575.42, names: ['NEO-6M'], members: ['neo-6m'] },
  {
    key: '2g4',
    label: '2.4 GHz',
    mhz: 2440,
    names: ['HC-05', 'nRF24', 'ESP32'],
    members: ['hc-05', 'nrf24l01', 'esp32'],
  },
]
/** Label slots across the top, in frequency order, so leader lines never cross. */
const SLOTS = [6, 29, 51, 97]
const TICKS = [
  { mhz: 10, label: '10 MHz' },
  { mhz: 100, label: '100 MHz' },
  { mhz: 1000, label: '1 GHz' },
]

/**
 * Chapter 07: Talk. The radios key up one by one in 3D; here a spectrum chart
 * shows where each one lives (four decades of frequency, three radios crowding
 * 2.4 GHz), and the link table doubles as the chart's table view.
 */
export function Talk({ chapter }: { chapter: Chapter }) {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(-1)
  const [hover, setHover] = useState<string | null>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const counter = el.querySelector<HTMLElement>('[data-v="msgs"]')!
    let msgs = 0
    let last = -2
    const tick = (_t: number, deltaMs: number) => {
      const b = scrollState.beat
      if (b < 5.6 || b > 7.2) return
      const a = activeRadio(b, RADIOS.length)
      if (a !== last) {
        last = a
        setActive(a)
      }
      // Simulated arrivals: about one message per second per live link.
      msgs += ((a + 1) * deltaMs) / 1000
      counter.textContent = Math.floor(msgs).toString().padStart(6, '0')
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  const liveIds = new Set(RADIOS.filter((_, i) => i <= active).map((r) => r.id))
  if (active >= 0) liveIds.add(GATEWAY.id)
  const current = active >= 0 ? RADIOS[active].id : null

  return (
    <section
      ref={root}
      id={chapter.id}
      data-beat={chapter.beat}
      aria-labelledby={`${chapter.id}-title`}
      className="relative h-[300svh]"
    >
      <div className="sticky top-0 flex h-svh items-center">
        <div className="grid-12 w-full gap-y-6">
          <ChapterHead chapter={chapter} className="col-span-12 md:col-span-4" />
          <div className="col-span-12 self-end border border-bone-faint bg-void/70 backdrop-blur-sm md:col-span-5 md:col-start-8 md:row-start-2">
            <div className="label flex justify-between border-b border-bone-faint px-3 py-2 text-bone-dim">
              <span>Spectrum · log scale</span>
              <span>
                Cloud{' '}
                <span className="text-copper tabular-nums" data-v="msgs">
                  000000
                </span>{' '}
                msgs
                <span className="text-copper">*</span>
              </span>
            </div>

            {/* The chart: leader-labelled stems on a log-frequency axis. */}
            <figure className="px-4 pt-3 pb-1">
              <div className="relative">
                <svg
                  viewBox="0 0 100 46"
                  preserveAspectRatio="none"
                  className="block h-32 w-full overflow-visible"
                  role="img"
                  aria-label="Where each radio sits on the spectrum: 13.56 MHz, 433 MHz, 1575 MHz, and three radios at 2.4 GHz"
                >
                  {TICKS.map((t) => (
                    <line
                      key={t.mhz}
                      x1={xOf(t.mhz)}
                      x2={xOf(t.mhz)}
                      y1={14}
                      y2={40}
                      stroke="rgb(31 90 64 / 0.45)"
                      strokeWidth={1}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  <line
                    x1={0}
                    x2={100}
                    y1={40}
                    y2={40}
                    stroke="rgb(231 228 218 / 0.35)"
                    strokeWidth={1}
                    vectorEffect="non-scaling-stroke"
                  />
                  {BANDS.map((band, i) => {
                    const x = xOf(band.mhz)
                    const live = band.members.some((m) => liveIds.has(m))
                    const isCurrent = current !== null && band.members.includes(current)
                    const colour = live ? '#e0874b' : 'rgb(231 228 218 / 0.35)'
                    return (
                      <g
                        key={band.key}
                        onPointerEnter={() => setHover(band.key)}
                        onPointerLeave={() => setHover(null)}
                      >
                        {/* Leader from the label slot down to the stem. */}
                        <polyline
                          points={`${SLOTS[i]},8 ${SLOTS[i]},11 ${x},18 ${x},40`}
                          fill="none"
                          stroke={colour}
                          strokeWidth={isCurrent ? 2 : 1}
                          vectorEffect="non-scaling-stroke"
                        />
                        {/* Hit target wider than the mark. */}
                        <rect x={x - 4} y={10} width={8} height={32} fill="transparent" />
                      </g>
                    )
                  })}
                </svg>
                {/* Markers and labels in HTML so they stay round and crisp at any width. */}
                {BANDS.map((band, i) => {
                  const x = xOf(band.mhz)
                  const live = band.members.some((m) => liveIds.has(m))
                  const isCurrent = current !== null && band.members.includes(current)
                  return (
                    <div key={band.key}>
                      <span
                        className={`absolute size-2.5 -translate-1/2 rounded-full border-2 border-void transition-colors duration-300 ${live ? 'bg-copper' : 'bg-bone-dim'} ${isCurrent ? 'ring-4 ring-copper/30' : ''}`}
                        style={{
                          left: `${x}%`,
                          top: '6.96rem',
                        }}
                        aria-hidden="true"
                      />
                      <span
                        className={`label absolute ${i === SLOTS.length - 1 ? 'right-0 text-right' : '-translate-x-1/2 text-center'} leading-tight whitespace-nowrap transition-colors duration-300 ${live ? 'text-bone' : 'text-bone-dim'}`}
                        style={{
                          left: i === SLOTS.length - 1 ? undefined : `${SLOTS[i]}%`,
                          top: '-0.65rem',
                        }}
                      >
                        {band.names.length > 1 ? (
                          <>
                            <span className="hidden sm:inline">{band.names.join(' · ')}</span>
                            <span className="sm:hidden">
                              {band.label} ×{band.names.length}
                            </span>
                          </>
                        ) : (
                          band.names.join(' · ')
                        )}
                      </span>
                      {hover === band.key && (
                        <span
                          className="label pointer-events-none absolute z-10 -translate-x-1/2 border border-copper/60 bg-void/95 px-2 py-1 whitespace-nowrap text-bone normal-case tracking-normal"
                          style={{ left: `${x}%`, top: '3.4rem' }}
                        >
                          <span className="text-copper">{band.label}</span> ·{' '}
                          {band.names.join(', ')}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
              <div className="relative mt-1 h-4">
                {TICKS.map((t) => (
                  <span
                    key={t.mhz}
                    className={`label absolute text-bone-dim ${t.mhz === F_MIN ? '' : '-translate-x-1/2'}`}
                    style={{ left: `${xOf(t.mhz)}%` }}
                  >
                    {t.label}
                  </span>
                ))}
              </div>
            </figure>

            {/* Link table: the chart's table view, and the order the radios key up. */}
            <table className="w-full border-t border-bone-faint text-left text-small">
              <caption className="sr-only">Radios, their bands, protocols and buses</caption>
              <thead className="label text-bone-dim">
                <tr>
                  <th className="px-3 py-1.5 font-normal">Radio</th>
                  <th className="px-3 py-1.5 font-normal">Band</th>
                  <th className="hidden px-3 py-1.5 font-normal sm:table-cell">Protocol</th>
                  <th className="px-3 py-1.5 font-normal">Bus</th>
                </tr>
              </thead>
              <tbody>
                {RADIOS.map((r, i) => (
                  <tr
                    key={r.id}
                    className={`border-t border-bone-faint transition-colors duration-500 ${i === active ? 'text-copper' : i < active ? 'text-bone' : 'text-bone-dim'}`}
                  >
                    <td className="px-3 py-1.5">{r.name}</td>
                    <td className="px-3 py-1.5 tabular-nums">
                      {r.band}
                      {r.unverified && <span className="text-copper">†</span>}
                    </td>
                    <td className="hidden px-3 py-1.5 sm:table-cell">{r.protocol}</td>
                    <td className="px-3 py-1.5 text-bone-dim">{r.bus}</td>
                  </tr>
                ))}
                <tr
                  className={`border-t border-mask transition-colors duration-500 ${active >= 0 ? 'text-bone' : 'text-bone-dim'}`}
                >
                  <td className="px-3 py-1.5">{GATEWAY.name} gateway</td>
                  <td className="px-3 py-1.5">{GATEWAY.band}</td>
                  <td className="hidden px-3 py-1.5 sm:table-cell">{GATEWAY.protocol} → cloud</td>
                  <td className="px-3 py-1.5 text-bone-dim">Wi-Fi</td>
                </tr>
              </tbody>
            </table>
            <p className="border-t border-bone-faint px-3 py-2 text-[0.6875rem] leading-relaxed text-bone-dim">
              † Not yet checked against the datasheet text. * Message count is simulated: about one
              per second per live link.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
