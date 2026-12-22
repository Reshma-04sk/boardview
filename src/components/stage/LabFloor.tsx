import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, ShaderMaterial, Vector2 } from 'three'
import type { Mesh } from 'three'
import { prefersReducedMotion } from '@/lib/motion'
import { scrollState } from '@/lib/scroll'
import { STATIONS } from './path'

/**
 * The lab floor: an infinite-looking blueprint grid drawn in a fragment shader
 * (1 unit minor lines, 10 unit major lines in solder-mask green), fading out
 * with distance, plus a copper scan ring that sweeps out from the origin when
 * the system boots, then copper current pulses running out along sparse grid
 * lines ("traces"). Anti-aliased with fwidth, so it stays crisp at any angle.
 */
export function LabFloor({ y = -4 }: { y?: number }) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uMinor: { value: new Color('#1f5a40') },
          uCopper: { value: new Color('#e0874b') },
          uScan: { value: 0 },
          uFade: { value: 70 },
          uTime: { value: 0 },
          uFlow: { value: 1 },
          uCentre: { value: new Vector2() },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uMinor;
          uniform vec3 uCopper;
          uniform float uScan;
          uniform float uFade;
          uniform float uTime;
          uniform float uFlow;
          uniform vec2 uCentre;
          varying vec3 vWorld;

          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

          // Current pulses: copper dashes running outward along a sparse subset of grid
          // lines, like signals leaving the board through PCB traces.
          float pulses(vec2 p) {
            vec2 cell = floor(p);
            vec2 f = fract(p);
            // Horizontal trace on this row?  ~1 row in 5, chosen by hash.
            float rowOn = step(0.8, hash(vec2(cell.y, 7.0)));
            float colOn = step(0.82, hash(vec2(cell.x, 3.0)));
            float lineH = smoothstep(0.06, 0.0, abs(f.y)) + smoothstep(0.94, 1.0, f.y);
            float lineV = smoothstep(0.06, 0.0, abs(f.x)) + smoothstep(0.94, 1.0, f.x);
            float speed = 6.0;
            // Dash travels away from the origin along the line, period 18 units.
            float dh = fract((abs(p.x) - uTime * speed) / 18.0 + hash(vec2(cell.y, 1.0)));
            float dv = fract((abs(p.y) - uTime * speed) / 18.0 + hash(vec2(cell.x, 2.0)));
            float dashH = smoothstep(0.0, 0.02, dh) * smoothstep(0.09, 0.02, dh);
            float dashV = smoothstep(0.0, 0.02, dv) * smoothstep(0.09, 0.02, dv);
            return rowOn * lineH * dashH + colOn * lineV * dashV;
          }

          float gridLine(vec2 p, float cell, float width) {
            vec2 g = abs(fract(p / cell - 0.5) - 0.5) / fwidth(p / cell);
            return 1.0 - min(min(g.x, g.y) / width, 1.0);
          }

          void main() {
            vec2 p = vWorld.xz;
            float minor = gridLine(p, 1.0, 1.0) * 0.1;
            float major = gridLine(p, 10.0, 1.2) * 0.28;
            // Fade with distance from the camera (not the origin), so every station gets a floor.
            float dist = length(p);
            float camDist = length(p - cameraPosition.xz);
            float fade = 1.0 - smoothstep(uFade * 0.25, uFade, camDist);
            // Scan ring: a thin copper band at radius uScan, with a soft trailing glow.
            float ring = smoothstep(1.2, 0.0, abs(dist - uScan)) * (1.0 - smoothstep(0.0, uFade, uScan));
            // Current radiates from whichever station is powered: the hero at boot, the build at the end.
            float fromCentre = length(p - uCentre);
            float flow = pulses(p - uCentre) * uFlow * (1.0 - smoothstep(6.0, 45.0, fromCentre));
            vec3 col = uMinor * (minor + major) * 1.6 + uCopper * (ring * 0.9 + flow * 1.6);
            float alpha = (minor + major + ring + flow) * fade;
            if (alpha < 0.002) discard;
            gl_FragColor = vec4(col, alpha);
          }
        `,
      }),
    [],
  )

  const mesh = useRef<Mesh>(null)
  const reduced = useMemo(() => prefersReducedMotion(), [])
  useFrame(({ clock }) => {
    const m = mesh.current?.material as ShaderMaterial | undefined
    if (!m) return
    // The scan sweeps outward once, during the boot intro; current starts flowing after it.
    m.uniforms.uScan.value = scrollState.intro * 80
    m.uniforms.uTime.value = clock.elapsedTime
    // From the projects chapter on, the pulses move to the power-on build and wait for its switch.
    const end = scrollState.beat > 8.2
    m.uniforms.uCentre.value.set(end ? STATIONS.power[0] : 0, end ? STATIONS.power[2] : 0)
    m.uniforms.uFlow.value = reduced ? 0 : end ? scrollState.outro : scrollState.intro
  })

  return (
    <mesh
      ref={mesh}
      rotation-x={-Math.PI / 2}
      position={[250, y, 0]}
      material={material}
      frustumCulled={false}
    >
      <planeGeometry args={[1300, 400]} />
    </mesh>
  )
}
