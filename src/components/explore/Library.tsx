'use client'

import { View } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { ACESFilmicToneMapping } from 'three'
import { isMobile } from '@/lib/motion'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES, getPart, parts, searchParts } from '@/content/registry'
import type { Category, Part } from '@/content/registry'
import { click } from '@/lib/sound'
import { Scramble } from '../ui/Scramble'
import { Inspect } from './Inspect'
import { PreviewScene } from './PreviewScene'
import { tuneRenderer } from '@/lib/webgl'

const EXPO = [0.16, 1, 0.3, 1] as const

/**
 * Tile widths (of 12 columns) repeat in three rows that each sum to 12, so the
 * catalogue reads as an asymmetric spread rather than a uniform card grid.
 */
const SPANS = [5, 4, 3, 3, 5, 4, 4, 3, 5]
const spanClass: Record<number, string> = {
  3: 'md:col-span-3',
  4: 'md:col-span-4',
  5: 'md:col-span-5',
}

/** Path → selected part id: /explore/dht22 → "dht22". */
function idFromPath(path: string | null): string | null {
  const m = path ? /^\/explore\/([^/]+)/.exec(path) : null
  return m && getPart(m[1]) ? m[1] : null
}

export function Library() {
  const pathname = usePathname()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | 'All'>('All')
  const [selected, setSelected] = useState<string | null>(null)
  const results = useMemo(() => searchParts(query, category), [query, category])
  // The shared canvas is client-only: it needs <body> as its event source.
  const [mounted, setMounted] = useState(false)
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), [])

  // Deep links (/explore/dht22) open after hydration: the inspect view builds
  // WebGL and canvas textures, so it never renders on the server.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelected(idFromPath(pathname))
    // Only on first mount; later changes come from open/close and popstate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep the selection in step with the URL (deep links, back/forward buttons).
  useEffect(() => {
    const onPop = () => setSelected(idFromPath(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const open = useCallback((id: string) => {
    click()
    setSelected(id)
    window.history.pushState(null, '', `/explore/${id}`)
  }, [])

  const close = useCallback(() => {
    setSelected(null)
    window.history.pushState(null, '', '/explore')
  }, [])

  const counts = useMemo(
    () =>
      Object.fromEntries(CATEGORIES.map((c) => [c, parts.filter((p) => p.category === c).length])),
    [],
  )
  const selectedPart = selected ? getPart(selected) : undefined

  return (
    <LayoutGroup>
      {/*
        One canvas behind the whole catalogue: every tile's preview is a drei <View>
        (a scissored viewport), so every live preview share a single WebGL context.
        It stops drawing while the inspect view covers it.
      */}
      {mounted && (
        <Canvas
          className="!fixed inset-0 !pointer-events-none"
          eventSource={document.body}
          frameloop={selected ? 'never' : 'always'}
          dpr={isMobile() ? 1 : [1, 1.75]}
          gl={{ antialias: true }}
          onCreated={({ gl }) => {
            tuneRenderer(gl)
            gl.toneMapping = ACESFilmicToneMapping
          }}
        >
          <View.Port />
        </Canvas>
      )}
      <section aria-labelledby="library-title" className="relative pt-28 pb-24">
        <header className="grid-12 items-end gap-y-6">
          <p className="label col-span-12 text-copper md:col-span-2">Parts library</p>
          <h1
            id="library-title"
            className="display col-span-12 text-[clamp(2.8rem,8vw,7.5rem)] md:col-span-7"
          >
            Explore
          </h1>
          <p className="col-span-12 text-small leading-relaxed text-bone-dim md:col-span-3">
            {parts.length} parts across {CATEGORIES.length} categories. Turn them, take them apart,
            hover the pins, copy the code.
          </p>
        </header>

        {/* Search and filters: a command line and a row of mono switches. */}
        <div className="grid-12 mt-12 gap-y-4 border-y border-bone-faint py-4">
          <label className="col-span-12 flex items-center gap-3 md:col-span-4">
            <span className="label text-copper" aria-hidden="true">
              &gt;
            </span>
            <span className="sr-only">Search parts</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="search parts, chips, protocols"
              className="w-full bg-transparent py-2 text-small text-bone placeholder:text-bone-dim/60 focus:outline-none"
            />
          </label>
          <div
            role="group"
            aria-label="Filter by category"
            className="col-span-12 flex flex-wrap gap-x-1 gap-y-2 md:col-span-8 md:justify-end"
          >
            {(['All', ...CATEGORIES] as const).map((c) => {
              const on = c === category
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    click(0.6)
                    setCategory(c)
                  }}
                  className={`label relative px-3 py-2 transition-colors duration-200 ${on ? 'text-void' : 'text-bone-dim hover:text-bone'}`}
                >
                  {on && (
                    <motion.span
                      layoutId="filter-pill"
                      className="absolute inset-0 bg-copper"
                      transition={{ duration: 0.45, ease: EXPO }}
                    />
                  )}
                  <span className="relative">
                    {c}
                    <sup className="ml-1 opacity-60">{c === 'All' ? parts.length : counts[c]}</sup>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <p className="label grid-12 mt-4 text-bone-dim" aria-live="polite">
          <span className="col-span-12">
            {results.length} result{results.length === 1 ? '' : 's'}
            {query && ` for “${query}”`}
          </span>
        </p>

        <ul className="grid-12 mt-6 gap-y-px">
          <AnimatePresence mode="popLayout">
            {results.map((part, i) => (
              <motion.li
                key={part.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.7, ease: EXPO, delay: Math.min(i, 8) * 0.03 }}
                className={`col-span-12 ${spanClass[SPANS[i % SPANS.length]]}`}
              >
                <Tile
                  part={part}
                  index={parts.indexOf(part)}
                  wide={SPANS[i % SPANS.length] >= 4}
                  onOpen={open}
                  hidden={selected === part.id}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {results.length === 0 && (
          <p className="grid-12 mt-16 text-bone-dim">
            <span className="col-span-12 md:col-span-6 md:col-start-4">
              Nothing matches. Try a chip name (ATmega328P), a protocol (I²C) or a category.
            </span>
          </p>
        )}
      </section>

      <AnimatePresence>
        {selectedPart && (
          <Inspect key={selectedPart.id} part={selectedPart} onClose={close} onOpen={open} />
        )}
      </AnimatePresence>
    </LayoutGroup>
  )
}

/**
 * One catalogue cell: a technical-drawing frame with crop marks, the live
 * preview, the name and two key specs. The frame and title are shared layout
 * elements, so opening a part morphs this cell into the inspect view.
 */
function Tile({
  part,
  index,
  wide,
  onOpen,
  hidden,
}: {
  part: Part
  index: number
  wide: boolean
  onOpen: (id: string) => void
  hidden: boolean
}) {
  const [hot, setHot] = useState(false)
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)

  // Mount the 3D preview only once the tile is near the viewport (lazy models).
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), {
      rootMargin: '200px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onOpen(part.id)}
      onPointerEnter={() => {
        setHot(true)
        click(0.3)
      }}
      onPointerLeave={() => setHot(false)}
      onFocus={() => setHot(true)}
      onBlur={() => setHot(false)}
      aria-label={`${part.name}: ${part.tagline}`}
      className="group relative block h-full w-full text-left outline-offset-[-2px]"
      style={{ visibility: hidden ? 'hidden' : 'visible' }}
    >
      <motion.div
        layoutId={`frame-${part.id}`}
        transition={{ duration: 0.8, ease: EXPO }}
        className="relative h-full border border-bone-faint bg-void/60 transition-colors duration-300 group-hover:border-copper/50"
      >
        <div className="flex items-start justify-between px-4 pt-4">
          <span className="label text-bone-dim">
            <span className="text-copper">{String(index + 1).padStart(2, '0')}</span> /{' '}
            {part.category}
          </span>
          <span className="label text-bone-dim">
            {part.model.kind === 'glb' ? 'Scanned model' : 'Procedural'}
          </span>
        </div>

        {/* Preview window with crop marks. */}
        <div className="relative mx-4 mt-3 h-[clamp(13rem,22vw,20rem)]">
          <CropMarks />
          {visible && (
            <View className="absolute inset-0">
              <PreviewScene part={part} hot={hot} />
            </View>
          )}
        </div>

        <div className="grid grid-cols-[1fr_auto] items-end gap-4 px-4 pt-4 pb-5">
          <div>
            <motion.h2
              layoutId={`title-${part.id}`}
              transition={{ duration: 0.8, ease: EXPO }}
              className="display text-[clamp(1.1rem,1.8vw,1.6rem)] leading-[0.95]"
            >
              <Scramble text={part.name} />
            </motion.h2>
            <p className="mt-2 text-small text-bone-dim">{part.tagline}</p>
          </div>
          <dl
            className={`label hidden max-w-[14rem] text-right text-bone-dim ${wide ? 'lg:block' : ''}`}
          >
            {part.specs.slice(0, 2).map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-bone">
                  {s.value}
                  {s.unverified && <span className="text-copper"> †</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </motion.div>
    </button>
  )
}

/** Four corner brackets, like the registration marks on a technical drawing. */
function CropMarks() {
  const c =
    'absolute size-3 border-bone-faint transition-colors duration-300 group-hover:border-copper'
  return (
    <span aria-hidden="true">
      <span className={`${c} top-0 left-0 border-t border-l`} />
      <span className={`${c} top-0 right-0 border-t border-r`} />
      <span className={`${c} bottom-0 left-0 border-b border-l`} />
      <span className={`${c} right-0 bottom-0 border-r border-b`} />
    </span>
  )
}
