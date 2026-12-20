import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { beatFromScroll, poseAt } from './timeline'
import type { Pose } from './timeline'
import { prefersReducedMotion } from './motion'

gsap.registerPlugin(ScrollTrigger)

/**
 * Shared, mutable scroll state. React never re-renders from it: the WebGL
 * scene reads it every frame in `useFrame`, and DOM widgets read it in their
 * own GSAP callbacks. Mutating one object is far cheaper than pushing scroll
 * through React state 60 times a second.
 */
export const scrollState = {
  /** Fractional section index (see `timeline.ts`). */
  beat: 0,
  /** 0..1 across the whole page. */
  progress: 0,
  /** Scroll velocity in px/s, signed. */
  velocity: 0,
  /** Pointer position, -1..1 from the viewport centre. */
  pointer: { x: 0, y: 0 },
  /** 0 until the preloader hands off, then animated to 1 (intro fade of the model). */
  intro: 0,
}

// Dev only: expose the state so poses can be tuned from the console (`__scroll.beat = 2.8`).
if (import.meta.env.DEV && typeof window !== 'undefined') {
  ;(window as unknown as { __scroll: typeof scrollState }).__scroll = scrollState
}

/** Dev only: a partial pose that overrides the keyframes, for tuning (`__scroll.override = { explode: 1 }`). */
let override: Partial<Pose> | null = null
if (import.meta.env.DEV && typeof window !== 'undefined') {
  Object.defineProperty(scrollState, 'override', {
    get: () => override,
    set: (v: Partial<Pose> | null) => (override = v),
  })
}

/** The pose for the current beat. Both the model and the camera read it every frame. */
export function currentPose(): Pose {
  const pose = poseAt(scrollState.beat)
  return override ? { ...pose, ...override } : pose
}

let lenis: Lenis | null = null

/** Scroll smoothly to a section id, or jump when motion is reduced. */
export function scrollToId(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  if (lenis) lenis.scrollTo(target, { duration: 1.6 })
  else target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

/**
 * Start Lenis smooth scrolling and the beat tracker. Lenis is driven by the
 * GSAP ticker (not its own rAF), so ScrollTrigger, Lenis and the scrubbed
 * timelines all advance in the same frame and never drift apart.
 * Returns a cleanup function.
 */
export function initScroll(): () => void {
  const reduced = prefersReducedMotion()

  let tick: ((time: number) => void) | null = null
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
    lenis.on('scroll', ScrollTrigger.update)
    tick = (time: number) => lenis?.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
  }

  // Section tops, measured on every ScrollTrigger refresh (load, resize, font swap).
  let stops: number[] = []
  const measure = () => {
    const max = ScrollTrigger.maxScroll(window)
    stops = Array.from(document.querySelectorAll<HTMLElement>('[data-beat]'))
      .sort((a, b) => Number(a.dataset.beat) - Number(b.dataset.beat))
      .map((el) => Math.min(el.getBoundingClientRect().top + window.scrollY, max))
  }
  ScrollTrigger.addEventListener('refresh', measure)

  // One page-wide trigger keeps beat, progress and velocity up to date.
  const tracker = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      scrollState.beat = beatFromScroll(self.scroll(), stops)
      scrollState.progress = self.progress
      scrollState.velocity = self.getVelocity()
    },
  })
  measure()

  const onPointer = (e: PointerEvent) => {
    scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    scrollState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  // Fonts change line heights, and with them every section top. Refresh once they settle.
  void document.fonts?.ready.then(() => ScrollTrigger.refresh())

  return () => {
    window.removeEventListener('pointermove', onPointer)
    ScrollTrigger.removeEventListener('refresh', measure)
    tracker.kill()
    if (tick) gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export { gsap, ScrollTrigger }
