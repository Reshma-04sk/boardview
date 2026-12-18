import { Canvas, useFrame } from '@react-three/fiber'
import { Html, Line, OrbitControls, useGLTF } from '@react-three/drei'
import { Component, Suspense, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import type { Group, Object3D } from 'three'
import type { ComponentData, Pin } from '../data/types'
import { approach, explodedPosition } from '../lib/explode'
import type { Vec3 } from '../lib/explode'
import { hasWebGL } from '../lib/webgl'
import { StaticFallback } from './StaticFallback'

const LABEL_LIFT: Vec3 = [0, 0, 1.8]
const EXPLODE_RATE = 6

export interface ModelViewerProps {
  component: ComponentData
  exploded: boolean
  showLabels: boolean
  /** When false the viewer is decorative: no pin markers, no manual orbit. */
  interactive: boolean
  autoRotate?: boolean
  selectedPin: Pin | null
  onSelectPin?: (pin: Pin) => void
  label: string
}

/** Viewer used on the home page and in the explorer. Falls back to the static image when WebGL or the model fails. */
export function ModelViewer(props: ModelViewerProps) {
  const fallback = <StaticFallback component={props.component} />
  if (!hasWebGL()) return fallback
  return (
    <ModelBoundary fallback={fallback}>
      <div className="viewer" role="group" aria-label={props.label}>
        <Canvas
          dpr={[1, 2]}
          shadows={false}
          camera={{ position: [0, 6, 12], fov: 35 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.9} />
          <directionalLight position={[5, 10, 7]} intensity={1.4} />
          <directionalLight position={[-6, -4, -5]} intensity={0.4} />
          <Suspense fallback={null}>
            <BoardModel {...props} />
          </Suspense>
          <OrbitControls
            makeDefault
            enabled={props.interactive}
            enableDamping
            dampingFactor={0.08}
            minDistance={4}
            maxDistance={30}
            autoRotate={props.autoRotate}
            autoRotateSpeed={0.6}
          />
        </Canvas>
      </div>
    </ModelBoundary>
  )
}

function BoardModel({
  component,
  exploded,
  showLabels,
  interactive,
  autoRotate,
  selectedPin,
  onSelectPin,
}: ModelViewerProps) {
  const gltf = useGLTF(component.model)
  const scene = useMemo(() => gltf.scene.clone(), [gltf.scene])
  const groupRef = useRef<Group>(null)
  const progress = useRef(0)

  // Resolve each part's node once. The node's own position is the rest position.
  const parts = useMemo(() => {
    const found: { obj: Object3D; base: Vec3; offset: Vec3 }[] = []
    for (const part of component.parts) {
      const obj = scene.getObjectByName(part.name)
      if (!obj) continue
      found.push({
        obj,
        base: [obj.position.x, obj.position.y, obj.position.z],
        offset: part.explodedOffset,
      })
    }
    return found
  }, [scene, component])

  useFrame((_, dt) => {
    progress.current = approach(progress.current, exploded ? 1 : 0, EXPLODE_RATE, dt)
    for (const p of parts) {
      const [x, y, z] = explodedPosition(p.base, p.offset, progress.current)
      p.obj.position.set(x, y, z)
    }
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += dt * 0.25
    }
  })

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
      {component.pins.map((pin) => {
        if (!pin.anchor) return null
        const anchor = pin.anchor
        const label: Vec3 = [
          anchor[0] + LABEL_LIFT[0],
          anchor[1] + LABEL_LIFT[1],
          anchor[2] + LABEL_LIFT[2],
        ]
        const isSelected = selectedPin?.name === pin.name && selectedPin?.number === pin.number
        return (
          <group key={`${pin.number ?? 'na'}-${pin.name}`}>
            {interactive && (
              <mesh
                position={anchor}
                onClick={(event) => {
                  event.stopPropagation()
                  onSelectPin?.(pin)
                }}
              >
                <sphereGeometry args={[0.14, 16, 16]} />
                <meshStandardMaterial color={isSelected ? '#f59e0b' : '#14b8a6'} />
              </mesh>
            )}
            {showLabels && (
              <>
                <Line points={[anchor, label]} color="#cbd5e1" lineWidth={1} />
                <Html position={label} center>
                  <span className="pin-label">{pin.name}</span>
                </Html>
              </>
            )}
          </group>
        )
      })}
    </group>
  )
}

interface BoundaryProps {
  fallback: ReactNode
  children: ReactNode
}

class ModelBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    // Log for debugging, but keep the page usable with the static image.
    console.warn('3D model failed to load', error)
  }

  render() {
    if (this.state.failed) return this.props.fallback
    return this.props.children
  }
}
