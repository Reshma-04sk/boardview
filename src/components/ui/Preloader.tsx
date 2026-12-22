'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/scroll'
import { prefersReducedMotion } from '@/lib/motion'
import { useUi } from '@/lib/store'

/**
 * Boot log typed after loading. Generic Linux-style lines; the bus speeds are
 * the standard I²C mode rates, not claims about a specific board.
 */
const BOOT_LOG = [
  '[    0.000000] Booting SILICON hardware explorer',
  '[    0.041872] gpio: 40-pin header mapped, 3V3 logic',
  '[    0.088310] i2c-1: standard mode 100 kHz, fast mode 400 kHz',
  '[    0.131902] spi0: 2 chip selects registered',
  '[    0.204417] uart0: 115200 8N1',
  '[    0.276455] scene: models resident, shaders compiled',
  '[  OK  ] Reached target System Assembly.',
]

/**
 * The schematic: an IC with pins, a resistor, a capacitor, an LED and ground,
 * joined by traces. Every path uses pathLength=1 so drawing is just
 * strokeDashoffset = 1 − progress.
 */
const SCHEMATIC = [
  // IC body and pins
  'M160 70 H260 V190 H160 Z',
  'M140 90 H160 M140 120 H160 M140 150 H160 M140 180 H160',
  'M260 90 H280 M260 120 H280 M260 150 H280 M260 180 H280',
  // Trace to resistor (zig-zag) and LED
  'M280 90 H330 L336 80 L348 100 L360 80 L372 100 L384 80 L390 90 H430',
  'M430 90 V110 M418 110 H442 L430 128 Z M418 128 H442 M444 104 L454 96 M448 114 L458 106',
  'M430 128 V170',
  // Ground symbol
  'M414 170 H446 M420 177 H440 M426 184 H434',
  // Capacitor to ground on the left
  'M140 150 H90 V160 M76 160 H104 M76 168 H104 M90 168 V190',
  'M78 190 H102 M83 196 H97 M87 202 H93',
  // Supply rail
  'M140 90 H60 V40 H300 V70',
  'M50 40 H70',
]

export function Preloader({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const progress = useUi((s) => s.loadProgress)
  const root = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const log = useRef<HTMLOListElement>(null)
  const [gone, setGone] = useState(false)
  const shown = Math.round(ready ? 100 : Math.min(progress, 99))

  // Draw the schematic to the real loading percentage, eased so it never jumps.
  useEffect(() => {
    if (!svg.current) return
    gsap.to(svg.current.querySelectorAll('path'), {
      strokeDashoffset: 1 - shown / 100,
      duration: 0.6,
      ease: 'expo.out',
      stagger: 0.02,
      overwrite: true,
    })
  }, [shown])

  // When loaded: type the boot log line by line, then lift the curtain.
  useEffect(() => {
    if (!ready || !root.current || !log.current) return
    const reduced = prefersReducedMotion()
    const lines = Array.from(log.current.children) as HTMLElement[]
    const tl = gsap.timeline({ delay: 0.3, onComplete: () => setGone(true) })

    lines.forEach((li, i) => {
      const text = BOOT_LOG[i]
      const counter = { n: 0 }
      tl.set(li, { autoAlpha: 1 })
      tl.to(counter, {
        n: text.length,
        duration: reduced ? 0 : Math.min(0.32, text.length * 0.008),
        ease: 'none', // typing is time-based, so linear is correct here
        onUpdate: () => {
          li.textContent = text.slice(0, Math.round(counter.n))
        },
      })
    })
    tl.to({}, { duration: reduced ? 0 : 0.35 })
      .call(onDone)
      .to(root.current, {
        clipPath: 'inset(0 0 100% 0)',
        duration: reduced ? 0.01 : 1.1,
        ease: 'expo.inOut',
      })

    return () => {
      tl.kill()
    }
  }, [ready, onDone])

  if (gone) return null

  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${shown}%`}
      className="blueprint fixed inset-0 z-[100] grid grid-rows-[1fr_auto] bg-void"
      style={{ clipPath: 'inset(0 0 0 0)' }}
    >
      <div className="grid-12 content-center">
        <div className="col-span-12 md:col-span-6 md:col-start-2">
          <p className="label mb-6 text-bone-dim">
            Schematic <span className="text-copper">SIL-01</span> / rev A
          </p>
          <svg
            ref={svg}
            viewBox="40 30 440 180"
            className="w-full max-w-[560px]"
            aria-hidden="true"
          >
            {SCHEMATIC.map((d, i) => (
              <path
                key={i}
                d={d}
                pathLength={1}
                fill="none"
                stroke={i === 4 ? 'var(--color-copper)' : 'var(--color-bone)'}
                strokeWidth="1.25"
                strokeLinecap="square"
                strokeDasharray="1"
                strokeDashoffset="1"
              />
            ))}
            <text x="170" y="135" className="fill-bone-dim font-mono text-[10px] tracking-[0.2em]">
              U1 SoC
            </text>
          </svg>
        </div>
        <ol
          ref={log}
          className="label col-span-12 mt-10 min-h-[9.5rem] space-y-1 normal-case tracking-normal text-bone-dim md:col-span-4 md:col-start-8 md:mt-0 md:self-center"
          aria-hidden="true"
        >
          {BOOT_LOG.map((line) => (
            <li
              key={line}
              className={`invisible whitespace-pre ${line.startsWith('[  OK') ? 'text-copper' : ''}`}
            />
          ))}
        </ol>
      </div>
      <div className="grid-12 items-end pb-8">
        <p className="display col-span-12 text-[clamp(6rem,26vw,12rem)] tabular-nums leading-none md:col-span-8">
          {String(shown).padStart(3, '0')}
          <span className="text-copper">%</span>
        </p>
        <p className="label col-span-12 pb-3 text-bone-dim md:col-span-4 md:justify-self-end md:text-right">
          Loading models
          <br />
          and compiling shaders
        </p>
      </div>
    </div>
  )
}
