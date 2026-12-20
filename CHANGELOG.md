# Changelog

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
