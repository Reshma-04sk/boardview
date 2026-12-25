# Changelog

## 2026-12-25: Launch fixes

### Added

- **404 page** (`not-found.tsx`) in the site's own design, for unknown URLs and unknown part ids.
- **Canonical URLs and share cards per page** (`src/lib/metadata.ts`). A shared part link now previews with that part's name instead of the home page's.

### Changed

- **Camera framing.** Teardown and Senses no longer run under the text columns, and phones centre their scenes (`portraitShift`).
- **Model caching.** GLBs were cached for a year as immutable, but their names carry no content hash, so a rebuilt model would never have reached returning visitors. They are now cached for a day and refreshed in the background.
- Part descriptions are shortened at a word boundary, not mid-word.
- README rewritten as a datasheet; the developer guide moved to `docs/ARCHITECTURE.md`.

### Fixed

- **Hero after scrolling back.** Leaving during the entry animation and returning to the top left the headline and copy half hidden. The exit animations now have explicit start values.
- **Wrong unit.** The HC-SR04 echo time read "MS" because the label style uppercased "µs".
- **Teardown callouts** on the left were shifted by their own width twice, so they floated away from their parts.

## 2026-12-22: Phase 6 (performance)

Lighthouse 12 on `next start` (local production build, Chrome with GPU WebGL). Medians, because single runs swing by up to 20 points with a GPU scene:

| Form factor | Before                  | After                    |
| ----------- | ----------------------- | ------------------------ |
| Desktop     | Performance 90, a11y 93 | Performance 93, a11y 100 |
| Mobile      | Performance 62, a11y 93 | Performance 63, a11y 100 |

Best Practices and SEO are 100 in every run. CLS stays ≤ 0.024.

### Changed

- **Lazy stations.** Chapters 02–10 mount the first time the story comes within about one chapter of them (`Nearby`), instead of all at load. Boot now loads 1 GLB, down from 7, and compiles only the hero's shaders.
- **Background shader compile.** Each station's materials compile with `renderer.compileAsync`, and the station stays hidden until the programs are ready (`Precompile`). This removes the hitch when a station first appears mid-scroll. The hero does the same before the preloader hands off.
- **Production renderer setting.** `debug.checkShaderErrors` is off in production builds, on all four canvases. The check queries link status straight away, which blocks until the driver finishes and defeats parallel shader compile. It stays on in development.
- **Idle model prefetch.** After boot, the remaining GLBs download one at a time in idle callbacks. This is skipped when Save-Data is on.
- **Inline CSS** (`experimental.inlineCss`): removes the one render-blocking stylesheet request.
- **Phone LCP.** The preloader counter is larger on phones, so the late hero reveal no longer replaces it as the LCP element. Measured with 4× CPU throttling, LCP is now the counter alone at first paint.
- **Accessibility 93 → 100.** Elements waiting for their moment (sensor cards, netlist rows, the radio table) dim to the palette's `bone-dim`, about 5:1, instead of to 30% opacity, which failed contrast. The split-flap board exposes its value through `sr-only` text, not `aria-label` on a `span`.

### Fixed

- **React "update during render" warning.** With lazy stations, model loads begin in the middle of a render. `LoadReporter` now subscribes to drei's progress store outside React and reports in a microtask.

### Measured and left alone

- **Remaining main-thread stalls are shader first-use:**

  | Shader                              | Stall   |
  | ----------------------------------- | ------- |
  | Environment reflection blur (PMREM) | ~430 ms |
  | Bloom and effect passes             | ~210 ms |
  | Pi Zero material                    | ~155 ms |

  These are WebGL programs being linked. Removing them means losing reflections or bloom, so they stay. Phones already skip post-processing.

- **Faster boot sequence.** I tried halving the typed boot log. It brings the hero in about a second sooner, but it moves the hand-off work into Lighthouse's window: desktop median 69 against 93. The boot log keeps its original pace.
- **KTX2 and LOD.** All 12 GLBs total 4.6 MB (the largest is 278 KB), with WebP textures and meshopt geometry. Stations far from the camera are already hidden and cost no draw calls, so LOD has nothing to cut. KTX2 needs `toktx`, which is not installed. It would help GPU memory more than download size here.
- **Mobile performance.** This stays in the 60s on Lighthouse's simulated mid-range phone, mostly from WebGL shader compiles under 4× CPU throttling. Real phones with a GPU fare better than the simulation. The site is still usable and readable before the 3D is ready.

## 2026-12-22: Phase 5 (polish, verification, deployment readiness)

### Changed

- **Profile.** The outro reads "Built by @Reshma-04sk" and links to the GitHub profile and this repo. LinkedIn, resume and email are `null` and hidden instead of showing placeholders. Project cards show a source link only when one exists. No `[ADD]` text remains, and an e2e test keeps it that way.
- **Headers.** The story header and the `/explore` header share one structure: wordmark home, main links, GitHub, and a `nav` landmark labelled "Main". The story header gets the same fade-to-void backdrop, so content no longer shows through behind the wordmark. A new e2e test checks the header on every route.
- **Phones.** In chapters 03–06 the copy anchors to the bottom of the screen, and the camera projection lifts each scene into the top part (`setViewOffset`), so the 3D is no longer hidden behind text.
- **Copy.** The hero promised "six senses" and "four actuators", and chapter 04 promised gas. It now says four senses and three actuators, matching what is on screen, and part counts come from the registry.

### Verified against manufacturer text this phase

- **NXP MFRC522** (datasheet): 13.56 MHz; ISO/IEC 14443 A, MIFARE and NTAG; supply 2.5–3.6 V, 3.3 V typical.
- **u-blox NEO-6** (GPS.G6-HW-09005): GPS L1 C/A with 50 channels; NMEA 0183 output; maximum navigation update rate 5 Hz on the NEO-6M.
- **Semtech SX1278** (product page): LoRa, 137–525 MHz, integrated +20 dBm PA.
- **Nordic nRF24 series** (product page): 2.4 GHz ISM band. Nordic now marks it "not recommended for new designs".

### Still unverified (†)

- nRF24L01 air rates and supply: the full specification was unreachable (403).
- The 433 MHz band of common SX1278 modules: that is a module choice, not a chip figure.
- The NEO-6M 9600 baud default: it depends on the configuration pins, and the PDF text does not show which row is the bold default.
- HC-05, DHT22, SG90, PIR, SSD1306, relay and BC547 figures: no official datasheet was reachable.

### Added

- **Deployment:** `sitemap.xml` (every part page included), `robots.txt`, a generated Open Graph share image, `authors` metadata, a site URL taken from `SITE_URL` or Vercel's production domain, `engines.node >= 20.9`, and `.vercel` and `.env*` in `.gitignore`. See "Deploying" in the README.

## 2026-12-22: Phase 4 (chapters 06–10)

### Added

- **06 Wiring.** The HC-SR04 circuit from the registry (VCC → 5V, Trig → D9, Echo → D10, GND → GND) is wired as you scroll. Each jumper is a tube drawn ring by ring along a Catmull-Rom curve, with Dupont housings at its ends. A USB cable then joins the Uno to the Pi Zero. When the last wire lands, instanced particles flow along every wire in its signal's direction. Wires and netlist rows highlight each other on hover, and the hovered net shows in the cursor reticle.
- **07 Talk.** RC522, SX1278, NEO-6M, HC-05 and nRF24L01 key up one by one. A radial-wave shader draws their rings; the GPS rings travel inward, because the receiver only listens. Packets hop to an ESP32 gateway, then up to a wireframe cloud. The DOM side is a log-frequency spectrum chart with leader labels and hover tooltips, plus the link table (the chart's table view) and a message counter labelled as simulated.
- **08 Fundamentals.** An infinite gallery with an SVG schematic symbol and governing law per part. It drifts, takes scroll velocity (with a velocity lean) and dragging, and pauses on hover or keyboard focus. With reduced motion it is a plain scrollable row.
- **09 Projects.** Four build sheets: smart home, weather station, robot car and security system. Block diagrams are generated from registry ids, and the part chips link to the inspect pages. Repo links are placeholders.
- **10 Power On.** The full build on one bench. As the outro scrolls (`scrollState.outro`, because the beat stops at 9 on the last chapter), the LEDs light in sequence with a click, a warm lamp comes up, the floor's current pulses restart from the bench, and the camera pulls back. Name and links come from `profile.ts`; `[ADD]` values show as "soon".
- **Four new registry parts**, each with a procedural model, pinout, circuit and code: nRF24L01, SX1278 LoRa, RC522 RFID and NEO-6M GPS. They also appear in `/explore` (32 parts).
- **Tests**: unit tests for the chapter 06–10 timing (all inside each chapter's pinned window), and an e2e test for the netlist hover, spectrum chart, gallery, build-sheet links and power-on.

### Fixed

- **Phones saw no 3D after the hero.** `CameraRig` scaled the camera's world position for portrait screens, which threw it hundreds of units off for every station away from the origin. It now scales the offset from the target.
- **Scroll velocity stuck at its last value when scrolling stopped.** It now decays to zero.
- **Chapter titles at 390 px.** The minimum size drops from 2.4 to 2 rem, so "Fundamentals" fits.

### Not verified this phase

All new radio figures are marked † in the registry and the chapter 07 table: nRF24L01 band, rate and supply; SX1278 modulation, band and supply; RC522 carrier, card standard and supply; NEO-6M signal, output and fix rate; HC-05 (as before). Their datasheets were not fetched this session. The ESP32 gateway figures are the verified ones from phase 3.

### Notes

- Uno and Pi Zero header positions in chapter 06 are placed by eye: the wires land on the right header, but not necessarily on the exact pin. Calibrating `Header.from/to` for the GLB boards is still open (see `docs/SANDBOX-PLAN.md`).
- Brief deviation: chapter 09 uses animated SVG block diagrams instead of mini R3F previews. Drawing scissor viewports into the story canvas would have fought the postprocessing pass, and `/explore` already shows every part live in 3D.
- On phones the chapter copy still covers much of the 3D in chapters 04–07. That is a phase 5 layout pass.

## 2026-12-20: Phase 3 (parts library, registry, chapters 2–5)

### Added

- **Model pipeline v2.** Every GLB in the source folder is picked up automatically, given a clean kebab-case id, converted from legacy spec/gloss to metal/rough where needed, and compressed. The result is 12 models, 48 MB down to 4.47 MB. Real sizes moved into the registry.
- **Component registry**: 28 parts across Boards, Sensors, Actuators, Displays, Comms, Passives and Power. 12 use scanned GLBs and 16 are procedural Three.js builds:
  - resistor and capacitors
  - LED, BC547 and NE555
  - potentiometer and button
  - 9 V battery and L7805
  - HC-SR04, PIR and LDR
  - relay and DC motor
  - HC-05
- **/explore**: search, category filters, an asymmetric catalogue and lazy live previews in one shared canvas.
- **Inspect view**: a shared-element transition from the tile, plus a deep-linkable URL per part.
- **Compare mode**, with the selection kept in the URL.
- **Story chapters 02–05**, each with one signature moment (see README).
- **Tests**: registry integrity, and e2e for the library, deep links, pairs-with navigation and compare, on desktop and phone.
- `docs/SANDBOX-PLAN.md`: the plan for the "build a circuit" sandbox.

### Verified against datasheet text this phase

- **ESP32** (Espressif datasheet v5.3): Xtensa LX6 up to 240 MHz, 520 KB SRAM, 802.11 b/g/n, Bluetooth v4.2 BR/EDR + LE.
- **NE555** (TI SLFS022K): the pinout, 4.5–16 V recommended supply, and T = 0.693 (Rᴀ + 2Rʙ) C. TI's product page says "5 V to 15 V"; the site uses the datasheet table.
- **L7805** (ST L78): up to 1.5 A output, 35 V max input.
- **HC-SR04** (ElecFreaks): 5 V, 15 mA, 2 cm – 4 m, 15°, 10 µs trigger, the pin order, and µs ÷ 58 = cm.
- **Arduino Uno** (docs.arduino.cc): ATmega328P, 16 MHz, 14 I/O (6 PWM), 6 analog, 1 KB EEPROM.
- **Arduino Nano**: 45 × 18 mm.
- **Raspberry Pi Zero** (product page): 1 GHz, 512 MB, mini HDMI, micro USB OTG.

Everything else is marked † in the data and in the UI until it's checked: DHT22, SG90, PIR, SSD1306, relay, BC547 and HC-05 figures, plus the Uno flash and SRAM. Those datasheets were unreachable or binary this session.

### Notes

- **Pin positions.** For procedural parts they come from tagged meshes, so they're exact. For GLB boards, the Pi Zero header positions are estimates, and the others list their pins without 3D markers until calibrated (see the sandbox plan).
- **FPS in the Chrome extension window.** It showed about 1 fps because Chrome throttles `requestAnimationFrame` in a background window. A foreground Playwright Chrome measured 59–61 fps in every chapter.

## 2026-12-20: SILICON phase 2 (scaffold, preloader, hero)

The repo is rebuilt from the Vite Pi Camera story into **SILICON / Hardware Explorer** on Next.js 16. The earlier site is in the git history (tag-free; see commit `d9a1a43`).

### Added

- A Next.js App Router scaffold with Tailwind v4 design tokens: Void, Bone, Mask and Copper; Archivo Expanded and JetBrains Mono; a strict type scale and a 12-column grid.
- A model pipeline (`scripts/models.mjs`) and manifest for 6 CC BY 4.0 GLBs: 26 MB down to 2.75 MB. The credits are read from each file's embedded metadata.
- A preloader. A schematic draws itself to the real load %, then a boot log is typed out and a curtain lifts.
- The hero:
  - the real Pi Zero under a copper rim light
  - a kinetic "SILICON" headline, with SplitText char masks, pointer repulsion and a scrubbed exit
  - a magnetic CTA with text scramble
  - a portrait composition for phones
- The lab floor shader: a blueprint grid, a boot scan ring, and copper current pulses running out along the traces.
- The chrome:
  - a sticky nav whose chapter name decodes on change
  - a full-screen menu with a focus trap
  - a page-transition curtain
  - a system-status HUD
  - a square-wave signal progress rail
  - a crosshair cursor that becomes a part-name reticle over 3D parts
  - grain
  - WebAudio hum and relay clicks, off by default
- Server-rendered chapter shells for 2–10, and a credits footer generated from the manifest.
- Tests: Vitest (beats, easing, camera path), and Playwright on desktop and phone (boot, chapters, menu jump, reduced motion, clean console).

### Verification to do

- Pi Zero figures on the hero (BCM2835, 1 GHz single core, 512 MB, 65 × 30 mm) come from the official product page, but haven't been re-checked word for word yet. The Raspberry Pi site blocks automated fetches. See `src/content/sources.ts`.
- The ESP32 and Nano servo-shield board sizes in the model pipeline are approximate (`approxSize: true`), because the exact variant modelled is unknown.
- Personal links in `src/content/profile.ts` are placeholders.

### Notes

- KTX2 textures need `toktx`, which isn't installed, so textures are WebP for now. Phase 6 revisits this.
- Resolved from the earlier site: the Pi Cam v2.1 Sketchfab URL is now known (it's in the GLB metadata) and is in the credits.
