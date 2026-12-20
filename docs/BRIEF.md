# SILICON / Hardware Explorer — design brief and build plan (approved 2026-12-20)

## Context

The current boardview site tells a one-board story about the Pi Camera, built with Vite and R3F. You want a flagship ECE portfolio piece at Awwwards Site-of-the-Day level: a WebGL scroll story where the visitor assembles an IoT system chapter by chapter.

Your decisions:

- **Replace boardview** with a Next.js app in the same repo (`Reshma-04sk/boardview`, private).
- The hero and teardown use the **real Pi Zero GLB**.
- Personal links are **placeholders**, except GitHub `Reshma-04sk`.
- I **stop after each phase** for your review.

Approving this plan is the "OK" on the brief.

## Skills in use

- `cinematic-3d-web`: one hero object, a long-lens camera for palm-sized parts, scroll beats, and two polish passes.
- `awwwards-web-effects`: the infinite gallery recipe for chapter 8, the 3D environment camera path, the dust/particle ideas, and the studio micro-UI.
- `web-wow-effects`: the exploded view for chapter 3, plus magnetic, split-flap and scramble type.
- `dataviz`: the chapter 7 cloud dashboard charts.
- `claude-in-chrome` and `run`: localhost screenshots and the juror reviews.
- There is no separate frontend or UI plugin installed. The `anthropic-skills:*` names in your brief resolve to the three plugin skills above.

## Research findings

Being honest about the limits: WebFetch only gets JavaScript shells from Lusion, Igloo and Bruno Simon, and Chrome refused to open igloo.inc. So the techniques below come from those studios' well-known public work, not from inspection today.

The 6 techniques I'll borrow:

| #   | Technique (source)                                                                                                             | Where it goes                                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| 1   | One persistent WebGL world with the camera flying between "stations", and DOM copy layered over it (Lusion, Active Theory)     | Whole site: every chapter is a station on one camera path |
| 2   | Pinned, scroll-scrubbed product turn with spec callouts that resolve in sequence (Apple product pages)                         | Ch 2 turntable, Ch 3 teardown                             |
| 3   | Kinetic display type with masked per-character reveals and velocity skew (common in SOTD)                                      | Hero headline, chapter titles                             |
| 4   | Studio micro-UI: corner coordinates, live timestamps, mono labels, text-scramble hovers (Lusion, Resn)                         | HUD, nav, part labels                                     |
| 5   | Shader dissolve and x-ray: a noise threshold with a glowing edge, then a Fresnel wireframe (Igloo-style material storytelling) | Ch 3 x-ray toggle, Ch 10 power-on                         |
| 6   | GPU particles flowing along curves, plus an infinite recycled gallery that bends with velocity (Bruno Simon / awwwards skill)  | Ch 6 current flow, Ch 8 gallery                           |

**21st.dev patterns to adapt.** I'll rebuild these myself rather than copying them, because per-component licences aren't shown and copies are capped at 2 a day:

- "Text Decode" (erictsai83) → scramble labels
- Motion "Split text" → chapter titles
- "Infinite Slider" (ibelick) → marquee
- "Holo Card" (ReactHive) → project tilt cards
- "Interactive Tech Stack Bento" (themeocean) → Ch 9 layout

## Design brief

**Concept line:** _"Every system starts as a pin."_ SILICON is an engineering lab at night. You don't read about hardware here; you wire it.

**Palette** (3 colours + 1 accent; anything else is a tint of these):

| Role                                         | Name   | Hex                   |
| -------------------------------------------- | ------ | --------------------- |
| Background                                   | Void   | `#07090A`             |
| Text                                         | Bone   | `#E7E4DA`             |
| Grids, schematics, solder-mask, oscilloscope | Mask   | `#1F5A40` (PCB green) |
| Accent: current, CTAs, active state          | Copper | `#E0874B`             |

**Fonts** (both OFL, self-hosted with `next/font`):

- **Archivo Expanded** (Archivo variable at width 125, weights 600–800) for display. It has the engineered, wide stance of Monument Extended without the commercial licence. Used for headlines only.
- **JetBrains Mono** for everything technical: labels, HUD, readouts, pinouts, body copy in specs. Its tabular figures keep changing numbers from jittering.
- No Inter.
- Strict scale (rem): 0.6875, 0.8125, 1, 1.25, 2, 3.5, 6, then `clamp(4rem, 11vw, 12rem)` for the hero.
- A 12-column asymmetric grid. Copy sits on columns 1–5 or 8–12, never centred, except the outro.

**Motion principles:**

- Entries: `expo.out`, 0.9–1.4 s.
- Camera and scene moves: `quart.inOut`, scrubbed, then smoothed with frame-rate-independent damping (λ 3–4).
- Each scroll beat changes one main thing.
- Staggers are 20–60 ms.
- Linear motion only for time-based signals: scope traces and readouts.
- Nothing pops in: every element enters on a scroll-tied timeline.
- Hover feedback stays under 200 ms. Magnetic pull is 0.35× and springs back elastically.

**Section map** (one beat per chapter; `vh` is scroll length):

| #   | Chapter      | 3D                                                                                    | DOM and interaction                                                                                   | Length     |
| --- | ------------ | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------- |
| 0   | Preloader    | –                                                                                     | An SVG schematic strokes in with real model %, then a boot log is typed out                           | –          |
| 1   | Hero         | Pi Zero GLB in a void with a copper rim light                                         | Giant kinetic "SILICON", magnetic CTA, sticky nav, a signal-line progress bar                         | 100        |
| 2   | The Brains   | Turntable: Pi 5 (procedural), Uno, ESP32, Pi Pico (procedural)                        | Scroll-snapped comparison (clock, cores, RAM, GPIO, voltage); MPU vs MCU shown as an OS-stack diagram | 400 sticky |
| 3   | Teardown     | Pi Zero explodes by named nodes: Processor, GPIO, SD card, mini-HDMI, micro-USB       | Leader-line callouts; x-ray/wireframe toggle (shader)                                                 | 300 sticky |
| 4   | Senses       | HC-SR04, DHT22, PIR, MPU6050, LDR, MQ-2 fly in and dock                               | A fake live readout per sensor (canvas sparklines)                                                    | 400 sticky |
| 5   | Motion       | SG90, DC motor + L298N, stepper, relay animate when triggered                         | Scroll fires each actuator; a state chip shows PWM duty, steps or coil state                          | 300 sticky |
| 6   | Wiring       | Tube wires snap sensor → breadboard → Uno → Pi with particle current                  | Hover any pin to see its pinout tooltip (raycast)                                                     | 300 sticky |
| 7   | Talk         | HC-05, NRF24L01, LoRa, RC522, NEO-6M emit shader wave rings; packets fly to a "cloud" | Dashboard panel: charts, protocol, band and range                                                     | 300 sticky |
| 8   | Fundamentals | – (DOM/2D)                                                                            | Infinite drag-and-scroll gallery: R, C, BJT, 555, op-amp, 7805, each with an SVG symbol and one line  | 200        |
| 9   | Projects     | Mini R3F previews (one shared canvas with scissor viewports)                          | Asymmetric bento: smart home, weather station, robot car, security system; hover tilt                 | 150        |
| 10  | Outro        | The full build powers on, LEDs cascade, the camera pulls back                         | Name, GitHub, LinkedIn and resume placeholders, credits footer                                        | 150        |

**Always-on details:**

- Custom cursor: a crosshair that becomes a part-name reticle over 3D meshes.
- Text scramble on hover.
- HUD: FPS, chapter, VCC 5.00 V, uptime, loaded models, sound.
- Page-transition curtain on menu jumps.
- Grain overlay.
- Sound, off by default: WebAudio-synthesised 50 Hz hum and relay clicks, so no audio files.

**Copy rule:** short, specific, engineer's voice. Every number (clock speeds, voltages, protocols, ranges) comes from a datasheet or official product page, with the URL recorded in `src/content/sources.ts`. Unverified numbers are left out, as in boardview's existing rule.

## Technical approach

**Stack:**

- Next.js (latest, App Router), TypeScript, Tailwind v4.
- R3F and drei.
- GSAP with ScrollTrigger and SplitText.
- Lenis.
- Framer Motion, only for the menu overlay, curtain and hover micro-interactions.
- `@react-three/postprocessing`: bloom, a subtle chromatic aberration, noise, vignette, and depth of field on desktop for hero and teardown only.

**Architecture:**

- `app/page.tsx` server-renders all chapter copy as semantic `<section>`s, for SEO and no-JS reading.
- `components/stage/Stage.tsx` is loaded with `next/dynamic` and `ssr: false`. It is one fixed canvas with chapter _stations_ along a `CatmullRomCurve3` camera path.
- **Reuse from boardview:**
  - The beat engine: `beatFromScroll`, `poseAt`, `damp`, `rangeOpacity` from `src/lib/timeline.ts`, with their tests.
  - Lenis on the GSAP ticker and the beat tracker from `src/lib/scroll.ts`.
  - `useGsap` from `src/lib/useGsap.ts`.
  - The positive `matchMedia` queries from `src/lib/motion.ts`.
  - The parent-space explode conversion in `src/scene/PiCamera.tsx`, including the `divideScalar(scale)` fix.
  - The anchors and hotspots pattern from `src/scene/anchors.ts` and `Hotspots.tsx`.
  - Dev hooks: `__scroll.override` and `__model`.
  - The e2e setup: installed-Chrome channel, 2 workers.
- **Lazy chapters:** a station's group mounts only while the beat is within ±1 of it. The next chapter's GLBs are preloaded with `useGLTF.preload`. Hidden stations are `visible=false`, so they cost no draw calls. The canvas pauses when the tab is hidden.

**Models.** All 6 GLBs in Downloads are CC BY 4.0, and their embedded metadata includes the source URLs:

- Pi Zero
- Uno (low poly)
- ESP32
- Nano
- Nano servo shield
- Pi Cam v2.1. This also fills in the missing boardview credit URL.

`scripts/models.mjs` does the following:

1. Inspects each GLB.
2. Compresses it: meshopt, KTX2 textures if `toktx` is available, otherwise WebP.
3. Keeps the node names.
4. Writes `public/models/manifest.json`: scale to millimetres, pivot, part groups, and credits.

The 5 MB budget becomes 8 MB across all models.

**Procedural library** (`components/stage/parts/*`):

- **Boards:** Pi 5, Pi Pico, breadboard.
- **Sensors:** HC-SR04, DHT22, PIR (Fresnel dome), MPU6050, LDR, MQ-2.
- **Actuators:** SG90, DC motor, L298N, NEMA17 stepper, relay.
- **Radios:** HC-05, NRF24L01, SX1278 LoRa, RC522, NEO-6M.
- **Passives and ICs:** R, C, BJT, 555, op-amp, 7805.

They are built from rounded boxes and cylinders, with instanced pin headers and canvas-drawn silkscreen. Shared materials: FR4, solder-mask, ENIG gold, matte plastic. Each part exposes named sub-groups so it can be exploded and animated.

**Shaders:**

- `traceGlow`: a copper dash moving along PCB traces.
- `currentFlow`: instanced particles along wire curves.
- `dissolve`: noise edge plus a Fresnel x-ray wireframe.
- `signalRings`: radial waves for the radios.
- Oscilloscope and sparkline readouts on 2D canvas in the DOM.

**Performance:**

- Instancing for pins and passives.
- DPR capped at 2, or 1.5 on mobile.
- KTX2 textures.
- `<Detailed>` LOD for heavy GLBs.
- No postprocessing on mobile, with half the particles.
- Reduced motion: no Lenis, scrub or particles; chapters show final assembled frames.
- The canvas loads after LCP. Target: Lighthouse desktop performance ≥ 90.

**SEO and accessibility:**

- Metadata API, an OG image via `next/og`, sitemap and robots.
- A skip link, keyboard-reachable nav, a menu overlay with a focus trap, and `aria-live` for the HUD set to polite and throttled.

## Phases (commit and push after each, then stop for review)

1. **Brief** (this document) → committed as `docs/BRIEF.md` at the start of phase 2.
2. **Scaffold, preloader and hero:**
   - Replace Vite with Next.js and move the tests.
   - Run the model pipeline and manifest.
   - Build design tokens, fonts, the stage, the beat engine, the preloader and boot log, the hero, the nav, the menu overlay, the curtain, the HUD, the cursor, grain and sound.
3. **Chapters 2–5:** brains turntable, teardown with x-ray, senses with readouts, actuators.
4. **Chapters 6–10:** wiring with current and pinouts, radios with the cloud dashboard, infinite fundamentals gallery, bento projects, outro power-on.
5. **Polish:** two juror passes over the whole site; copy pass; datasheet verification of every number.
6. **Performance:** Lighthouse, LOD, KTX2, mobile and reduced-motion audits.

**Juror loop each phase:**

1. Run the dev and prod builds.
2. Screenshot desktop at 1280 and phone at 390, using Chrome plus the Playwright script from boardview.
3. Score Design, Usability, Creativity and Content out of 10.
4. Fix the lowest items.
5. Re-score, for up to 2 iterations.
6. Report the scores honestly, even if some stay below 8.

## Files (representative)

- **New:**
  - `app/layout.tsx`, `app/page.tsx`, `app/opengraph-image.tsx`
  - `components/stage/{Stage,CameraPath,stations/*,parts/*,shaders/*}.tsx`
  - `components/ui/{Preloader,Nav,MenuOverlay,Curtain,Hud,Cursor,Magnetic,Scramble,SoundToggle}.tsx`
  - `components/chapters/{Hero,Brains,Teardown,Senses,Motion,Wiring,Talk,Fundamentals,Projects,Outro}.tsx`
  - `content/{chips,sensors,actuators,radios,fundamentals,projects,profile,sources}.ts`
  - `scripts/models.mjs`
- **Ported:** `src/lib/{timeline,scroll,motion,useGsap}.ts` → `lib/`.
- **Removed:** the Vite entry and config, `src/sections/*`, `src/scene/*`.
- **Kept:** git history, the Playwright and Vitest setup (adapted), `public/models/LICENSES.md` (rewritten with all 6 credits).

## Verification

- `npm test`: timeline, beat, camera-path and manifest-schema unit tests.
- `npm run lint`, `npm run build`.
- `npm run e2e`:
  - The preloader hands off.
  - Each chapter scrolls in.
  - The menu jumps.
  - Pin hover shows a pinout.
  - Reduced motion is calm.
  - The phone project passes.
  - The console stays clean.
- After each phase:
  - Localhost screenshots and a scroll GIF in Chrome, sent to you with the juror scorecard.
  - `npx lighthouse` on `next start` in phase 6.
