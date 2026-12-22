'use client'

import { View } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ACESFilmicToneMapping } from 'three'
import { getPart, parts } from '@/content/registry'
import type { Part } from '@/content/registry'
import { isMobile } from '@/lib/motion'
import { click } from '@/lib/sound'
import { PreviewScene } from './PreviewScene'
import { tuneRenderer } from '@/lib/webgl'

const BOARDS = parts.filter(
  (p) => p.category === 'Boards' && p.id !== 'breadboard' && p.id !== 'nano-servo-shield',
)

/**
 * Compare two boards side by side: live models (one shared canvas, two Views)
 * and a merged spec table where rows that differ are marked in copper.
 * Selection lives in the URL (?a=…&b=…) so a comparison can be shared.
 */
export function Compare() {
  const [a, setA] = useState('arduino-uno')
  const [b, setB] = useState('esp32')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    // Read the shared selection after hydration so server and client HTML match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (getPart(q.get('a') ?? '')) setA(q.get('a')!)
    if (getPart(q.get('b') ?? '')) setB(q.get('b')!)
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) window.history.replaceState(null, '', `/explore/compare?a=${a}&b=${b}`)
  }, [a, b, mounted])

  const left = getPart(a)!
  const right = getPart(b)!
  const rows = useMemo(() => mergeSpecs(left, right), [left, right])

  return (
    <section aria-labelledby="compare-title" className="relative pt-28 pb-24">
      {mounted && (
        <Canvas
          className="!pointer-events-none !fixed inset-0"
          eventSource={document.body}
          dpr={isMobile() ? 1 : [1, 1.75]}
          onCreated={({ gl }) => {
            tuneRenderer(gl)
            gl.toneMapping = ACESFilmicToneMapping
          }}
        >
          <View.Port />
        </Canvas>
      )}
      <header className="grid-12 items-end gap-y-4">
        <p className="label col-span-12 text-copper md:col-span-2">Compare</p>
        <h1
          id="compare-title"
          className="display col-span-12 text-[clamp(2.4rem,6vw,5.5rem)] md:col-span-7"
        >
          Board vs board
        </h1>
        <p className="col-span-12 text-small text-bone-dim md:col-span-3">
          Pick two brains. Rows that differ are marked in copper.{' '}
          <Link
            href="/explore"
            className="underline decoration-bone-faint underline-offset-4 hover:text-copper"
          >
            Back to the library
          </Link>
        </p>
      </header>

      <div className="grid-12 mt-10 gap-y-6">
        {[
          { id: a, set: setA, other: b, part: left },
          { id: b, set: setB, other: a, part: right },
        ].map((side, i) => (
          <div key={i} className="col-span-12 border border-bone-faint md:col-span-6">
            <label className="label flex items-center justify-between gap-4 border-b border-bone-faint px-4 py-3 text-bone-dim">
              <span>{i === 0 ? 'A' : 'B'}</span>
              <select
                value={side.id}
                onChange={(e) => {
                  click()
                  side.set(e.target.value)
                }}
                className="flex-1 bg-transparent text-right text-bone focus:outline-none"
              >
                {BOARDS.map((p) => (
                  <option
                    key={p.id}
                    value={p.id}
                    disabled={p.id === side.other}
                    className="bg-void"
                  >
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="relative h-[clamp(14rem,28vw,24rem)]">
              {mounted && (
                <View className="absolute inset-0">
                  <PreviewScene key={side.id} part={side.part} hot={false} />
                </View>
              )}
            </div>
            <p className="border-t border-bone-faint px-4 py-3 text-small text-bone-dim">
              {side.part.tagline}
            </p>
          </div>
        ))}
      </div>

      <table className="grid-12 mt-10 w-full text-small">
        <caption className="sr-only">
          {left.name} compared with {right.name}
        </caption>
        <thead className="col-span-12 grid grid-cols-[1fr_2fr_2fr] border-b border-bone-faint">
          <tr className="contents">
            <th className="label py-2 text-left font-normal text-bone-dim">Spec</th>
            <th className="label py-2 text-left font-normal text-bone-dim">{left.name}</th>
            <th className="label py-2 text-left font-normal text-bone-dim">{right.name}</th>
          </tr>
        </thead>
        <tbody className="col-span-12">
          {rows.map((r) => (
            <tr key={r.label} className="grid grid-cols-[1fr_2fr_2fr] border-b border-bone-faint">
              <th
                scope="row"
                className={`py-2.5 text-left font-normal ${r.differs ? 'text-copper' : 'text-bone-dim'}`}
              >
                {r.label}
              </th>
              <td className="py-2.5">{r.a ?? <span className="text-bone-dim">–</span>}</td>
              <td className="py-2.5">{r.b ?? <span className="text-bone-dim">–</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="grid-12 mt-3 text-[0.6875rem] text-bone-dim">
        <span className="col-span-12">† Not yet checked against the datasheet text.</span>
      </p>
    </section>
  )
}

/** Union of both spec lists by label, in first-seen order. */
function mergeSpecs(a: Part, b: Part) {
  const labels = [...new Set([...a.specs.map((s) => s.label), ...b.specs.map((s) => s.label)])]
  const fmt = (p: Part, label: string) => {
    const s = p.specs.find((x) => x.label === label)
    return s ? `${s.value}${s.unverified ? ' †' : ''}` : undefined
  }
  return labels.map((label) => {
    const va = fmt(a, label)
    const vb = fmt(b, label)
    return { label, a: va, b: vb, differs: va !== vb }
  })
}
