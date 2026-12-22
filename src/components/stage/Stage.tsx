import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer, Sparkles, useProgress } from '@react-three/drei'
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { Component, Suspense, useEffect } from 'react'
import type { ReactNode } from 'react'
import { ACESFilmicToneMapping, SRGBColorSpace, Vector2 } from 'three'
import { isMobile } from '@/lib/motion'
import { setUi } from '@/lib/store'
import { CameraRig } from './CameraRig'
import { stagePortal } from './portal'
import { LabFloor } from './LabFloor'
import { Nearby } from './Nearby'
import { Precompile } from './Precompile'
import { BrainsStation } from './stations/BrainsStation'
import { HeroStation } from './stations/HeroStation'
import { MotionStation } from './stations/MotionStation'
import { PowerOnStation } from './stations/PowerOnStation'
import { TalkStation } from './stations/TalkStation'
import { WiringStation } from './stations/WiringStation'
import { SensesStation } from './stations/SensesStation'
import { TeardownStation } from './stations/TeardownStation'
import { tuneRenderer } from '@/lib/webgl'

const VOID = '#07090a'
const COPPER = '#e0874b'
/** Subtle: a quarter of a pixel of fringing at the frame edges, not a glitch effect. */
const CA_OFFSET = new Vector2(0.00045, 0.0003)

/**
 * Forwards drei's loading progress to the DOM preloader and the HUD. Subscribed
 * outside React: three's loading manager fires during the render of whichever
 * model starts loading (stations mount lazily), and a React state update there
 * would be an update-during-render. A microtask moves it after the render.
 */
function LoadReporter() {
  useEffect(() => {
    const push = () =>
      queueMicrotask(() => {
        const { progress, loaded, total } = useProgress.getState()
        setUi({ loadProgress: progress, modelsLoaded: loaded, modelsTotal: Math.max(total, 1) })
      })
    push()
    return useProgress.subscribe(push)
  }, [])
  return null
}

/**
 * The lab: one fixed canvas behind the whole page. Chapters are stations in
 * one world; the camera travels between them as the beat changes. R3F events
 * are sourced from <body> so parts stay hoverable under the DOM layer.
 */
export default function Stage({ onReady }: { onReady: () => void }) {
  const mobile = isMobile()

  return (
    <SceneBoundary onError={onReady}>
      <div ref={stagePortal} className="fixed inset-0 -z-0" aria-hidden="true">
        <Canvas
          dpr={mobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 6, 60], fov: 22, near: 0.5, far: 400 }}
          gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
          eventSource={document.body}
          eventPrefix="client"
          onCreated={({ gl }) => {
            tuneRenderer(gl)
            gl.toneMapping = ACESFilmicToneMapping
            gl.toneMappingExposure = 1.05
            gl.outputColorSpace = SRGBColorSpace
            gl.localClippingEnabled = true // chapter 03 x-ray scan
          }}
        >
          <color attach="background" args={[VOID]} />
          <fog attach="fog" args={[VOID, 38, 120]} />

          {/* Key: cool, from top left. Rim: copper, from behind right. Fill: barely there. */}
          <directionalLight position={[-8, 12, 10]} intensity={2.1} color="#f1efe8" />
          <spotLight
            position={[10, 6, -10]}
            angle={0.5}
            penumbra={1}
            intensity={260}
            distance={60}
            decay={1.3}
            color={COPPER}
          />
          <directionalLight position={[6, -4, 6]} intensity={0.25} color="#8fb8a4" />
          <ambientLight intensity={0.08} />

          {/* Studio reflections from light panels, so nothing loads off-site. */}
          <Environment resolution={256} frames={1}>
            <Lightformer intensity={2} position={[0, 6, 4]} scale={[12, 1.5, 1]} />
            <Lightformer
              intensity={0.9}
              position={[-8, 2, 2]}
              rotation-y={Math.PI / 2}
              scale={[8, 2, 1]}
            />
            <Lightformer
              intensity={0.7}
              color={COPPER}
              position={[8, 0, -3]}
              rotation-y={-Math.PI / 2}
              scale={[6, 2, 1]}
            />
          </Environment>

          <LabFloor />
          <Suspense fallback={null}>
            <Precompile onDone={onReady}>
              <HeroStation />
            </Precompile>
          </Suspense>
          {/* Chapters 02–10 mount as the story approaches them, so boot only pays for the hero. */}
          <Nearby beat={1}>
            <BrainsStation />
          </Nearby>
          <Nearby beat={2}>
            <TeardownStation />
          </Nearby>
          <Nearby beat={3}>
            <SensesStation />
          </Nearby>
          <Nearby beat={4}>
            <MotionStation />
          </Nearby>
          {/* Chapters 06, 07 and 10. 08 and 09 are DOM-led over a dim floor. */}
          <Nearby beat={5}>
            <WiringStation />
          </Nearby>
          <Nearby beat={6}>
            <TalkStation />
          </Nearby>
          <Nearby beat={9} ahead={1.4}>
            <PowerOnStation />
          </Nearby>

          {/* Dust in the lamp light: gives a palm-sized board a sense of scale. */}
          <Sparkles
            count={mobile ? 50 : 140}
            scale={[40, 18, 30]}
            size={1.4}
            speed={0.15}
            opacity={0.35}
            color="#d9d3c4"
          />

          <CameraRig />
          <LoadReporter />

          {!mobile && (
            <EffectComposer multisampling={4}>
              <Bloom
                mipmapBlur
                luminanceThreshold={0.9}
                luminanceSmoothing={0.15}
                intensity={0.45}
              />
              <ChromaticAberration
                offset={CA_OFFSET}
                radialModulation
                modulationOffset={0.35}
                blendFunction={BlendFunction.NORMAL}
              />
              <Noise premultiply opacity={0.45} />
              <Vignette offset={0.25} darkness={0.75} />
            </EffectComposer>
          )}
        </Canvas>
      </div>
    </SceneBoundary>
  )
}

interface BoundaryProps {
  children: ReactNode
  onError: () => void
}

/** If WebGL or a model fails, drop the canvas; the blueprint backdrop and all copy remain. */
class SceneBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.warn('Stage failed to load', error)
    document.documentElement.classList.add('no-webgl')
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
