'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useState } from 'react'
import { models } from '@/content/models'
import { gsap, initScroll, scrollState, ScrollTrigger, setScrollLocked } from '@/lib/scroll'
import { setUi } from '@/lib/store'
import { hasWebGL } from '@/lib/webgl'
import { Cursor } from './ui/Cursor'
import { Curtain } from './ui/Curtain'
import { Hud } from './ui/Hud'
import { MenuOverlay } from './ui/MenuOverlay'
import { Nav } from './ui/Nav'
import { Preloader } from './ui/Preloader'
import { SignalLine } from './ui/SignalLine'

/**
 * Once the hero is up, download the remaining GLBs one at a time while the
 * browser is idle. They land in the HTTP cache, so a station that mounts later
 * only has to parse, not wait on the network.
 */
function prefetchModels() {
  if (typeof window === 'undefined') return
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    ?.saveData
  if (saveData) return
  const queue = models.map((m) => m.url)
  const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 400))
  const next = () => {
    const url = queue.shift()
    if (!url) return
    fetch(url, { priority: 'low' } as RequestInit)
      .catch(() => undefined)
      .finally(() => idle(next))
  }
  idle(next)
}

// three.js, R3F and postprocessing load in their own chunk, client-only, after the DOM paints.
const Stage = dynamic(() => import('./stage/Stage'), { ssr: false })

/**
 * Client shell around the server-rendered chapters: smooth scroll, the WebGL
 * stage behind everything, and the UI chrome (nav, HUD, cursor, curtain) on top.
 */
export function Experience({ children }: { children: React.ReactNode }) {
  const [webgl, setWebgl] = useState<boolean | null>(null)
  const [sceneReady, setSceneReady] = useState(false)

  useEffect(() => {
    const ok = hasWebGL()
    // Decided after mount: the server cannot know, and the stage is client-only anyway.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWebgl(ok)
    if (!ok) {
      document.documentElement.classList.add('no-webgl')
      setSceneReady(true)
    }
    setScrollLocked(true) // the preloader owns the screen until it hands off
    const cleanup = initScroll()
    // Never keep people behind the preloader if a model stalls on a slow network.
    const safety = window.setTimeout(() => setSceneReady(true), 15000)
    return () => {
      cleanup()
      window.clearTimeout(safety)
    }
  }, [])

  const onSceneReady = useCallback(() => setSceneReady(true), [])

  const onBooted = useCallback(() => {
    setScrollLocked(false)
    setUi({ booted: true })
    // Raise the hero board out of the dark; the stage reads `intro` every frame.
    gsap.to(scrollState, { intro: 1, duration: 2.6, ease: 'expo.out' })
    ScrollTrigger.refresh()
    prefetchModels()
  }, [])

  return (
    <>
      <a
        href="#main"
        className="label fixed top-3 left-3 z-[200] -translate-y-[200%] bg-bone px-3 py-2 text-void focus:translate-y-0"
      >
        Skip to content
      </a>
      {webgl && <Stage onReady={onSceneReady} />}
      {/* Static backdrop when WebGL is unavailable: the blueprint grid alone. */}
      <div
        className="blueprint pointer-events-none fixed inset-0 -z-10 opacity-60"
        aria-hidden="true"
      />
      <div className="relative z-10">{children}</div>
      <Nav />
      <SignalLine />
      <Hud />
      <MenuOverlay />
      <Curtain />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <Preloader ready={sceneReady} onDone={onBooted} />
    </>
  )
}
