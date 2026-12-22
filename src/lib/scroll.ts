import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { beatFromScroll } from './timeline'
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
  /** 0..1 through the last chapter (the beat itself stops at 9 there). Set by the Outro section. */
  outro: 0,
  /** Number of chapters measured (sections with data-beat). */
  chapters: 0,
}

// Dev only: expose the state so camera beats can be tuned from the console (`__scroll.beat = 2.8`).
if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined') {
  ;(window as unknown as { __scroll: typeof scrollState }).__scroll = scrollState
}

let lenis: Lenis | null = null

/** Scroll smoothly to a section id, or jump when motion is reduced. */
export function scrollToId(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  if (lenis) lenis.scrollTo(target, { duration: 1.6 })
  else target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

/** Jump to a section instantly. Used behind the page-transition curtain. */
export function jumpToId(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  if (lenis) lenis.scrollTo(target, { immediate: true, force: true })
  else target.scrollIntoView({ behavior: 'auto' })
  ScrollTrigger.update()
}

/** Pause or resume smooth scrolling (menu overlay open, preloader running). */
export function setScrollLocked(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop()
    else lenis.start()
  }
  document.documentElement.style.overflow = locked ? 'hidden' : ''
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
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4, anchors: true })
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
    scrollState.chapters = stops.length
  }
  ScrollTrigger.addEventListener('refresh', measure)

  // ScrollTrigger only reports velocity while scrolling; once the page rests, let it fall to 0.
  let lastUpdate = 0
  const settle = () => {
    if (scrollState.velocity !== 0 && performance.now() - lastUpdate > 120) {
      scrollState.velocity *= 0.8
      if (Math.abs(scrollState.velocity) < 1) scrollState.velocity = 0
    }
  }
  gsap.ticker.add(settle)

  // One page-wide trigger keeps beat, progress and velocity up to date.
  const tracker = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      lastUpdate = performance.now()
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
    gsap.ticker.remove(settle)
    if (tick) gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export { gsap, ScrollTrigger }
