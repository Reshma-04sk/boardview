import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  DoubleSide,
  IcosahedronGeometry,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  ShaderMaterial,
  Vector3,
} from 'three'
import type { Group } from 'three'
import { GATEWAY, RADIOS } from '@/content/radios'
import { getPart } from '@/content/registry'
import { activeRadio } from '@/content/signals'
import { prefersReducedMotion } from '@/lib/motion'
import { scrollState } from '@/lib/scroll'
import { damp } from '@/lib/timeline'
import type { Vec3 } from '@/lib/timeline'
import { PartModel } from '../../parts/PartModel'
import { STATIONS } from '../path'
import { Station } from './common'

/** Radios on a shallow arc in front of the gateway; the cloud floats above it. */
const SPOTS: Vec3[] = RADIOS.map((_, i) => {
  const a = ((i - (RADIOS.length - 1) / 2) / RADIOS.length) * 1.5
  return [Math.sin(a) * 13, 0, Math.cos(a) * 7 - 3]
})
const GATE: Vec3 = [0, 1.2, -5.5]
const CLOUD: Vec3 = [0, 10, -7]
const PACKETS = 3

/** Radial waves in a flat disc: out from a transmitter, or in toward a receiver. */
function ringMaterial(inward: boolean) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uAmp: { value: 0 },
      uDir: { value: inward ? -1 : 1 },
      uColor: { value: new Color(inward ? '#3f9e72' : '#e0874b') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uAmp;
      uniform float uDir;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float r = length(vUv - 0.5) * 2.0;          // 0 at the radio, 1 at the disc edge
        float phase = fract(r * 4.0 - uTime * 0.9 * uDir);
        float ring = smoothstep(0.0, 0.05, phase) * smoothstep(0.16, 0.05, phase);
        float fade = smoothstep(1.0, 0.25, r) * smoothstep(0.03, 0.12, r);
        float a = ring * fade * uAmp;
        if (a < 0.004) discard;
        gl_FragColor = vec4(uColor * 1.6, a);
      }
    `,
  })
}

/**
 * Chapter 07 signature: the radios key up one at a time as you scroll. Each one
 * sends rings across the bench (the GPS receiver's rings travel inward: it only
 * listens), then its packets hop to the ESP32 gateway and up to the cloud. By the
 * end every link is busy at once.
 */
export function TalkStation() {
  const reduced = useMemo(() => prefersReducedMotion(), [])
  const rings = useMemo(() => RADIOS.map((r) => ringMaterial(Boolean(r.receiveOnly))), [])
  const amps = useRef(RADIOS.map(() => 0))
  const cloud = useRef<Group>(null)
  const packets = useRef<InstancedMesh>(null)
  const cloudMat = useMemo(
    () =>
      new MeshBasicMaterial({
        color: '#e0874b',
        wireframe: true,
        transparent: true,
        opacity: 0.35,
        toneMapped: false,
      }),
    [],
  )
  const packetMat = useMemo(
    () => new MeshBasicMaterial({ color: '#ffb27a', toneMapped: false }),
    [],
  )
  const packetGeo = useMemo(() => new BoxGeometry(0.22, 0.22, 0.22), [])
  const cloudGeo = useMemo(() => new IcosahedronGeometry(2.2, 1), [])
  const dummy = useMemo(() => new Object3D(), [])
  const tmp = useMemo(() => new Vector3(), [])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const b = scrollState.beat
    const active = activeRadio(b, RADIOS.length)
    const t = clock.elapsedTime
    rings.forEach((m, i) => {
      // The newest radio rings loudest; earlier ones keep a quieter carrier.
      const target = i === active ? 1 : i < active ? 0.35 : 0
      amps.current[i] = damp(amps.current[i], target, 4, dt)
      m.uniforms.uAmp.value = amps.current[i]
      m.uniforms.uTime.value = reduced ? 0 : t
    })
    if (cloud.current) {
      cloud.current.rotation.y += dt * 0.15
      const s = 0.9 + Math.min(1, (active + 1) / RADIOS.length) * 0.25
      cloud.current.scale.setScalar(damp(cloud.current.scale.x, s, 3, dt))
    }

    // Packets: radio → gateway (a hop over the bench), then gateway → cloud (straight up).
    const mesh = packets.current
    if (!mesh) return
    RADIOS.forEach((_, i) => {
      const from = SPOTS[i]
      for (let k = 0; k < PACKETS; k++) {
        const id = i * PACKETS + k
        const on = !reduced && i <= active
        const u = ((t * 0.32 + k / PACKETS + i * 0.17) % 1) * 2
        if (!on) {
          dummy.scale.setScalar(0)
        } else if (u < 1) {
          tmp.set(
            from[0] + (GATE[0] - from[0]) * u,
            from[1] + 0.6 + (GATE[1] - from[1]) * u + Math.sin(u * Math.PI) * 2.4,
            from[2] + (GATE[2] - from[2]) * u,
          )
          dummy.position.copy(tmp)
          dummy.scale.setScalar(Math.min(1, u * 6, (1 - u) * 6 + 0.4))
        } else {
          const v = u - 1
          tmp.set(
            GATE[0],
            GATE[1] + 0.8 + (CLOUD[1] - GATE[1] - 0.8) * v,
            GATE[2] + (CLOUD[2] - GATE[2]) * v,
          )
          dummy.position.copy(tmp)
          dummy.scale.setScalar(Math.min(1, (1 - v) * 5) * 0.8)
        }
        dummy.rotation.set(t * 2 + id, t * 1.5, 0)
        dummy.updateMatrix()
        mesh.setMatrixAt(id, dummy.matrix)
      }
    })
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <Station beat={6} position={STATIONS.talk}>
      {RADIOS.map((r, i) => (
        <group key={r.id} position={SPOTS[i]}>
          {/* Lying on the bench, face up and tipped toward the camera. */}
          <group position={[0, 0.5, 0]} rotation={[-Math.PI / 2 + 0.55, 0, 0]}>
            <Suspense fallback={null}>
              <PartModel part={getPart(r.id)!} />
            </Suspense>
          </group>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 0]} material={rings[i]}>
            <planeGeometry args={[11, 11]} />
          </mesh>
        </group>
      ))}
      <group position={GATE} rotation={[-Math.PI / 2 + 0.6, 0, 0]}>
        <Suspense fallback={null}>
          <PartModel part={getPart(GATEWAY.id)!} />
        </Suspense>
      </group>
      <group ref={cloud} position={CLOUD}>
        <mesh geometry={cloudGeo} material={cloudMat} />
        <mesh geometry={cloudGeo} scale={0.55}>
          <meshBasicMaterial color="#e0874b" transparent opacity={0.08} toneMapped={false} />
        </mesh>
      </group>
      <instancedMesh
        ref={packets}
        args={[packetGeo, packetMat, RADIOS.length * PACKETS]}
        frustumCulled={false}
      />
    </Station>
  )
}
