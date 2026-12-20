import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/scroll'

/**
 * Loading screen. Shows model download progress (reported by the lazy scene
 * chunk, so this file stays free of three.js), then lifts like a curtain
 * once the scene reports ready, and calls `onDone` to start the hero intro.
 */
interface PreloaderProps {
  ready: boolean
  /** 0..100 */
  progress: number
  onDone: () => void
}

export function Preloader({ ready, progress, onDone }: PreloaderProps) {
  const root = useRef<HTMLDivElement>(null)
  const [gone, setGone] = useState(false)
  const shown = Math.round(ready ? 100 : Math.min(progress, 99))

  useEffect(() => {
    if (!ready || !root.current) return
    const tl = gsap
      .timeline({ delay: 0.25, onComplete: () => setGone(true) })
      .to('.preloader__count, .preloader__label', {
        yPercent: -100,
        autoAlpha: 0,
        duration: 0.6,
        ease: 'power3.in',
      })
      .call(onDone)
      .to(root.current, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '<')
    return () => {
      tl.kill()
    }
  }, [ready, onDone])

  if (gone) return null
  return (
    <div ref={root} className="preloader" role="status" aria-live="polite">
      <p className="preloader__label eyebrow">Calibrating sensor</p>
      <p className="preloader__count display">
        {shown}
        <span>%</span>
      </p>
      <span className="preloader__bar" style={{ transform: `scaleX(${shown / 100})` }} />
    </div>
  )
}
