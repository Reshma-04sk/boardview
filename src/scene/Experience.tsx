import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls, Sparkles, useProgress } from '@react-three/drei'
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { Component, Suspense, useEffect } from 'react'
import type { ReactNode } from 'react'
import { ACESFilmicToneMapping, SRGBColorSpace } from 'three'
import { isMobile } from '../lib/motion'
import { CameraRig } from './CameraRig'
import { Hotspots } from './Hotspots'
import { PiCamera } from './PiCamera'

const BG = '#07080b'
const ACCENT = '#ff3d6e'

/** `?debug` in the URL swaps the scroll rig for orbit controls and draws axes. */
const DEBUG = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug')

/**
 * One full-screen canvas fixed behind the page. Every section scrolls over it,
 * and the scene reacts to the shared scroll beat instead of mounting its own
 * canvas, so there is a single WebGL context and one model in memory.
 */
interface ExperienceProps {
  onReady: () => void
  onProgress: (percent: number) => void
}

/** Forwards drei's loading progress to the DOM preloader. */
function ProgressReporter({ onProgress }: { onProgress: (percent: number) => void }) {
  const progress = useProgress((s) => s.progress)
  useEffect(() => onProgress(progress), [progress, onProgress])
  return null
}

export default function Experience({ onReady, onProgress }: ExperienceProps) {
  const mobile = isMobile()

  return (
    <SceneBoundary onError={onReady}>
      <div className={`stage${DEBUG ? ' stage--debug' : ''}`} aria-hidden="true">
        <Canvas
          dpr={mobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0.2, 9], fov: 28, near: 0.1, far: 60 }}
          gl={{ antialias: !mobile, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.toneMapping = ACESFilmicToneMapping
            gl.toneMappingExposure = 1.05
            gl.outputColorSpace = SRGBColorSpace
          }}
        >
          <color attach="background" args={[BG]} />
          <fog attach="fog" args={[BG, 11, 26]} />

          {/* Key: one strong warm-white light from top left. */}
          <directionalLight position={[-4, 6, 5]} intensity={2.4} color="#fff4e6" />
          {/* Fill: weak and cool, so the shadow side is not black. */}
          <directionalLight position={[5, -2, 3]} intensity={0.35} color="#9fb8ff" />
          <ambientLight intensity={0.12} />

          {/* Studio reflections from light panels instead of a downloaded HDR, so nothing loads off-site. */}
          <Environment resolution={256} frames={1}>
            <Lightformer intensity={2.2} position={[0, 4, 2]} scale={[8, 1.2, 1]} form="rect" />
            <Lightformer
              intensity={1.2}
              position={[-5, 1, 1]}
              rotation-y={Math.PI / 2}
              scale={[6, 2, 1]}
            />
            <Lightformer
              intensity={0.45}
              color={ACCENT}
              position={[5, 0, -2]}
              rotation-y={-Math.PI / 2}
              scale={[4, 2, 1]}
            />
            <Lightformer intensity={0.6} position={[0, -3, 3]} scale={[6, 1, 1]} />
          </Environment>

          <ProgressReporter onProgress={onProgress} />
          <Suspense fallback={null}>
            <PiCamera onReady={onReady} />
            <Hotspots />
          </Suspense>

          {/* Floating dust gives the palm-sized board a sense of scale and depth. */}
          <Sparkles
            count={mobile ? 40 : 110}
            scale={[12, 7, 8]}
            size={1.6}
            speed={0.18}
            opacity={0.45}
            color="#cfd6ff"
          />

          {DEBUG ? (
            <>
              <OrbitControls makeDefault />
              <axesHelper args={[2]} />
            </>
          ) : (
            <CameraRig color={ACCENT} />
          )}

          {!mobile && (
            <EffectComposer multisampling={0}>
              <Bloom
                mipmapBlur
                luminanceThreshold={0.95}
                luminanceSmoothing={0.2}
                intensity={0.35}
              />
              <Noise premultiply opacity={0.5} />
              <Vignette offset={0.28} darkness={0.72} />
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

/** If the model or WebGL fails, drop the canvas and let the page show its static fallback. */
class SceneBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.warn('3D scene failed to load', error)
    document.documentElement.classList.add('no-webgl')
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
