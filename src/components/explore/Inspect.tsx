'use client'

import { Bounds, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { motion } from 'framer-motion'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { ACESFilmicToneMapping } from 'three'
import { getPart } from '@/content/registry'
import type { Part } from '@/content/registry'
import { isMobile } from '@/lib/motion'
import { click } from '@/lib/sound'
import { hasPinMarkers, PartModel } from '../parts/PartModel'
import { Scramble } from '../ui/Scramble'
import { StudioLights } from './StudioLights'
import { tuneRenderer } from '@/lib/webgl'

const EXPO = [0.16, 1, 0.3, 1] as const

/**
 * Full inspect view for one part. The 3D frame and the title are shared layout
 * elements with the catalogue tile, so the tile grows into this view.
 */
export function Inspect({
  part,
  onClose,
  onOpen,
}: {
  part: Part
  onClose: () => void
  onOpen: (id: string) => void
}) {
  const [exploded, setExploded] = useState(false)
  const [showPins, setShowPins] = useState(true)
  const [activePin, setActivePin] = useState<string | null>(null)
  const linkedPins = useMemo(() => hasPinMarkers(part), [part])
  const panel = useRef<HTMLDivElement>(null)

  // Escape closes; focus moves into the dialog and the page behind stops scrolling.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      prev?.focus()
    }
  }, [onClose])

  return (
    <motion.div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`inspect-${part.id}`}
      className="fixed inset-0 z-40 overflow-y-auto bg-void/96 backdrop-blur-sm lg:overflow-hidden"
      initial={{ backgroundColor: 'rgba(7,9,10,0)' }}
      animate={{ backgroundColor: 'rgba(7,9,10,0.96)' }}
      exit={{ backgroundColor: 'rgba(7,9,10,0)', transition: { duration: 0.5 } }}
    >
      <div className="grid-12 gap-y-8 pt-24 pb-16 lg:h-full lg:pb-8">
        {/* Viewer: the morph target of the tile frame. */}
        <motion.div
          layoutId={`frame-${part.id}`}
          transition={{ duration: 0.8, ease: EXPO }}
          className="relative col-span-12 h-[58svh] border border-bone-faint lg:col-span-7 lg:h-full"
        >
          <Viewer
            part={part}
            exploded={exploded}
            showPins={showPins}
            activePin={activePin}
            onPinHover={setActivePin}
          />

          <div className="label pointer-events-none absolute top-4 left-4 text-bone-dim">
            Drag to orbit · scroll to zoom{linkedPins.size ? ' · hover a pin' : ''}
          </div>
          <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
            <Toggle on={exploded} onClick={() => setExploded((v) => !v)}>
              Exploded view
            </Toggle>
            {linkedPins.size > 0 && (
              <Toggle on={showPins} onClick={() => setShowPins((v) => !v)}>
                Pins
              </Toggle>
            )}
          </div>
          <p className="label absolute right-4 bottom-4 text-bone-dim">
            {part.model.kind === 'glb' ? 'Scanned model' : 'Procedural model'}
          </p>
        </motion.div>

        {/* Data sheet column. */}
        <motion.article
          className="col-span-12 lg:col-span-5 lg:h-full lg:overflow-y-auto lg:pr-2"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0, transition: { duration: 0.9, ease: EXPO, delay: 0.25 } }}
          exit={{ opacity: 0, x: 40, transition: { duration: 0.3 } }}
        >
          <button
            type="button"
            data-autofocus
            onClick={onClose}
            className="label mb-6 text-bone-dim hover:text-copper"
          >
            ← <Scramble text="Back to library" /> <span className="ml-2 opacity-60">Esc</span>
          </button>
          <p className="label text-copper">{part.category}</p>
          <motion.h2
            id={`inspect-${part.id}`}
            layoutId={`title-${part.id}`}
            transition={{ duration: 0.8, ease: EXPO }}
            className="display mt-2 text-[clamp(2rem,3.6vw,3.5rem)]"
          >
            {part.name}
          </motion.h2>
          <p className="mt-3 text-lead text-bone-dim">{part.tagline}</p>

          <Block title="Specs">
            <dl className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-6 text-small">
              {part.specs.map((s) => (
                <div key={s.label} className="contents">
                  <dt className="border-b border-bone-faint py-2 text-bone-dim">{s.label}</dt>
                  <dd className="border-b border-bone-faint py-2 text-bone">
                    {s.value}
                    {s.unverified && (
                      <span
                        className="ml-1 text-copper"
                        title="Not yet checked against the datasheet text"
                      >
                        †
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            {part.specs.some((s) => s.unverified) && (
              <p className="mt-2 text-[0.6875rem] text-bone-dim">
                † Not yet checked against the datasheet text.
              </p>
            )}
          </Block>

          <Block title="Pinout">
            {part.pinout.map((h, hi) => (
              <div key={hi} className="mb-4">
                {h.label && <p className="label mb-2 text-bone-dim">{h.label}</p>}
                <ul className="grid grid-cols-2 gap-x-4 text-small sm:grid-cols-3">
                  {h.pins.map((pin, i) => {
                    const key = `${hi}-${i}`
                    const linked = linkedPins.has(key)
                    return (
                      <li
                        key={key}
                        onPointerEnter={() => linked && setActivePin(key)}
                        onPointerLeave={() => linked && setActivePin(null)}
                        className={`border-b border-bone-faint py-1.5 transition-colors ${activePin === key ? 'text-copper' : ''}`}
                      >
                        <span className="text-bone">{pin.name}</span>
                        <span className="block text-[0.6875rem] text-bone-dim">{pin.fn}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </Block>

          <Block title="How it works">
            <p className="text-small leading-relaxed text-bone">{part.howItWorks}</p>
          </Block>

          <Block title={`Typical circuit · ${part.circuit.title}`}>
            <ol className="text-small">
              {part.circuit.nets.map((n, i) => (
                <li
                  key={i}
                  className="grid grid-cols-[1fr_auto_1fr] items-baseline gap-3 border-b border-bone-faint py-2"
                >
                  <span className="text-bone">{n.from}</span>
                  <span className="text-copper" aria-label="connects to">
                    ──▸
                  </span>
                  <span className="text-bone">
                    {n.to}
                    {n.note && (
                      <span className="block text-[0.6875rem] text-bone-dim">{n.note}</span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          </Block>

          {part.code && (
            <Block title={`Code · ${part.code.title}`}>
              <CodeBlock code={part.code.code} lang={part.code.lang} />
            </Block>
          )}

          {part.pairsWith.length > 0 && (
            <Block title="Pairs well with">
              <ul className="flex flex-wrap gap-2">
                {part.pairsWith.map((id) => {
                  const other = getPart(id)
                  if (!other) return null
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => onOpen(id)}
                        className="label border border-bone-faint px-3 py-2 text-bone transition-colors hover:border-copper hover:text-copper"
                      >
                        <Scramble text={other.name} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Block>
          )}

          {part.sources.length > 0 && (
            <Block title="Sources">
              <ul className="space-y-1 text-small">
                {part.sources.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-bone-dim underline decoration-bone-faint underline-offset-4 hover:text-copper"
                    >
                      {s.label}
                    </a>
                    {s.verified && <span className="label ml-2 text-mask-glow">checked</span>}
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </motion.article>
      </div>
    </motion.div>
  )
}

function Viewer(props: {
  part: Part
  exploded: boolean
  showPins: boolean
  activePin: string | null
  onPinHover: (k: string | null) => void
}) {
  const mobile = isMobile()
  return (
    <Canvas
      dpr={mobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 3, 10], fov: 26 }}
      gl={{ antialias: true }}
      onCreated={({ gl }) => {
        tuneRenderer(gl)
        gl.toneMapping = ACESFilmicToneMapping
      }}
    >
      <StudioLights intensity={1.1} />
      <Suspense fallback={null}>
        {/* Bounds frames the part once on load, whatever its size. */}
        <Bounds fit clip observe margin={1.3}>
          <group rotation={[0.35, -0.5, 0]}>
            <PartModel
              part={props.part}
              explode={props.exploded ? 1 : 0}
              pins={props.showPins}
              activePin={props.activePin}
              onPinHover={props.onPinHover}
            />
          </group>
        </Bounds>
      </Suspense>
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={0.5}
        maxDistance={60}
      />
    </Canvas>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h3 className="label mb-3 border-b border-bone-faint pb-2 text-bone-dim">{title}</h3>
      {children}
    </section>
  )
}

function Toggle({
  on,
  onClick,
  children,
}: {
  on: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        click()
        onClick()
      }}
      className={`label border px-3 py-2 transition-colors duration-200 ${on ? 'border-copper bg-copper text-void' : 'border-bone-faint bg-void/70 text-bone hover:border-copper'}`}
    >
      {children}
    </button>
  )
}

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="relative border border-bone-faint bg-black/40">
      <div className="label flex items-center justify-between border-b border-bone-faint px-3 py-2 text-bone-dim">
        <span>{lang === 'python' ? 'Python' : 'Arduino C++'}</span>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(code)
            click()
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1600)
          }}
          className="hover:text-copper"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-[0.75rem] leading-relaxed text-bone">
        <code>{code}</code>
      </pre>
    </div>
  )
}
