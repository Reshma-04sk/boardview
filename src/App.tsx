import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { gsap, initScroll, scrollState, ScrollTrigger } from './lib/scroll'
import { hasWebGL } from './lib/webgl'
import { Hero } from './sections/Hero'
import { Specs } from './sections/Specs'
import { Teardown } from './sections/Teardown'
import { Gallery } from './sections/Gallery'
import { Columns } from './sections/Columns'
import { Numbers } from './sections/Numbers'
import { Outro } from './sections/Outro'
import { Header } from './ui/Header'
import { ProgressRail } from './ui/ProgressRail'
import { Cursor } from './ui/Cursor'
import { Preloader } from './ui/Preloader'

// three.js, R3F and postprocessing live in their own chunk; the DOM paints first.
const Experience = lazy(() => import('./scene/Experience'))

export default function App() {
  const webgl = hasWebGL()
  // `sceneReady`: the model is mounted (or WebGL is unavailable). `intro`: the preloader has lifted.
  const [sceneReady, setSceneReady] = useState(!webgl)
  const [intro, setIntro] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!webgl) document.documentElement.classList.add('no-webgl')
    return initScroll()
  }, [webgl])

  // Safety net: never keep people behind the preloader if the model stalls on a slow network.
  useEffect(() => {
    const t = window.setTimeout(() => setSceneReady(true), 12000)
    return () => window.clearTimeout(t)
  }, [])

  const onSceneReady = useCallback(() => setSceneReady(true), [])

  const onPreloaderDone = useCallback(() => {
    setIntro(true)
    // Bring the board up out of the dark; PiCamera and CameraRig read `intro` every frame.
    gsap.to(scrollState, { intro: 1, duration: 2.4, ease: 'power2.out' })
    // Layout is final now (fonts, gallery height): re-measure every trigger.
    ScrollTrigger.refresh()
  }, [])

  return (
    <>
      <a className="skip-link" href="#specs">
        Skip to content
      </a>
      {webgl && (
        <Suspense fallback={null}>
          <Experience onReady={onSceneReady} onProgress={setProgress} />
        </Suspense>
      )}
      <div className="fallback-art" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <Header />
      <ProgressRail />
      <main>
        <Hero ready={intro} />
        <Specs />
        <Teardown />
        <Gallery />
        <Columns />
        <Numbers />
        <Outro />
      </main>
      <Cursor />
      <Preloader ready={sceneReady} progress={progress} onDone={onPreloaderDone} />
    </>
  )
}
