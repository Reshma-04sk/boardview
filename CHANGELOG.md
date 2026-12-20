# Changelog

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
