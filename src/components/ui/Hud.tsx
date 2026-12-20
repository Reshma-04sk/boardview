'use client'

import { useEffect, useRef, useState } from 'react'
import { chapters } from '@/content/chapters'
import { gsap, scrollState } from '@/lib/scroll'
import { savedSoundPreference, setSound, click } from '@/lib/sound'
import { setUi, useUi } from '@/lib/store'

const pad = (n: number, w = 2) => String(n).padStart(w, '0')

/**
 * "System status" readout in the bottom-left corner: FPS, chapter, beat,
 * supply rail, uptime and models loaded, plus the sound toggle. The numbers
 * are written straight into the DOM on the GSAP ticker (no React re-renders),
 * and the readout is hidden from screen readers: it is decoration, not content.
 */
export function Hud() {
  const booted = useUi((s) => s.booted)
  const soundOn = useUi((s) => s.soundOn)
  const loaded = useUi((s) => s.modelsLoaded)
  const total = useUi((s) => s.modelsTotal)
  const readout = useRef<HTMLDListElement>(null)
  const panel = useRef<HTMLElement>(null)
  const [hint, setHint] = useState(false)
  // localStorage is client-only: read it after hydration so server and client HTML match.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setHint(savedSoundPreference()), [])

  useEffect(() => {
    const el = readout.current
    if (!el) return
    const fpsEl = el.querySelector<HTMLElement>('[data-k=fps]')!
    const chEl = el.querySelector<HTMLElement>('[data-k=ch]')!
    const beatEl = el.querySelector<HTMLElement>('[data-k=beat]')!
    const upEl = el.querySelector<HTMLElement>('[data-k=up]')!
    const started = performance.now()
    let frames = 0
    let last = performance.now()

    const tick = () => {
      frames++
      const now = performance.now()
      if (now - last >= 500) {
        fpsEl.textContent = pad(Math.round((frames * 1000) / (now - last)))
        frames = 0
        last = now
        const s = Math.floor((now - started) / 1000)
        upEl.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`
      }
      const i = Math.min(chapters.length - 1, Math.max(0, Math.round(scrollState.beat)))
      chEl.textContent = `${chapters[i].index}/${chapters.length}`
      beatEl.textContent = scrollState.beat.toFixed(2)
      // The hero has its own spec readout and a full-width headline: the HUD
      // waits until the visitor is a third of the way past it.
      if (panel.current) panel.current.dataset.away = scrollState.beat < 0.35 ? '1' : '0'
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <aside
      ref={panel}
      data-away="1"
      className={`group label pointer-events-none fixed inset-x-0 bottom-0 z-40 hidden items-center gap-6 border-t border-bone-faint bg-void/70 px-[clamp(1.25rem,3.2vw,3rem)] py-2 text-bone-dim backdrop-blur-sm transition-[opacity,translate] duration-700 ease-[var(--ease-expo)] data-[away=1]:translate-y-full data-[away=1]:opacity-0 md:flex ${
        booted ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <p className="flex items-center gap-2 text-bone" aria-hidden="true">
        <span className="relative inline-flex size-1.5">
          <span className="absolute inset-0 animate-ping rounded-full bg-mask-glow opacity-60 motion-reduce:hidden" />
          <span className="relative size-1.5 rounded-full bg-mask-glow" />
        </span>
        Sys nominal
      </p>
      <dl
        ref={readout}
        className="flex flex-1 items-baseline gap-x-2 tabular-nums [&>dd]:mr-4 [&>dd]:text-bone"
        aria-hidden="true"
      >
        <dt>Fps</dt>
        <dd data-k="fps">--</dd>
        <dt>Ch</dt>
        <dd data-k="ch">01/10</dd>
        <dt>Beat</dt>
        <dd data-k="beat">0.00</dd>
        <dt>Vcc</dt>
        <dd>5.00 V</dd>
        <dt>Uptime</dt>
        <dd data-k="up">00:00:00</dd>
        <dt>Models</dt>
        <dd>
          {loaded}/{total || '-'}
        </dd>
      </dl>
      <button
        type="button"
        className="label pointer-events-auto flex group-data-[away=1]:pointer-events-none items-center gap-2 text-bone hover:text-copper"
        aria-pressed={soundOn}
        title={hint && !soundOn ? 'Sound was on last visit' : undefined}
        onClick={() => {
          const next = !soundOn
          setSound(next)
          setUi({ soundOn: next })
          click()
        }}
      >
        <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
          {[0.4, 1, 0.65, 0.85].map((h, i) => (
            <span
              key={i}
              className={`w-[2px] bg-current ${soundOn ? 'animate-pulse' : ''}`}
              style={{ height: soundOn ? `${h * 100}%` : '20%', animationDelay: `${i * 120}ms` }}
            />
          ))}
        </span>
        Sound {soundOn ? 'on' : 'off'}
      </button>
    </aside>
  )
}
