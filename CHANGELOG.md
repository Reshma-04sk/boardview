# Changelog and project notes

## 2026-12-20: Scroll story redesign

The component explorer is replaced by a single cinematic scroll story about the Raspberry Pi Camera Module v2.1.

### Added

- The Pi Camera v2.1 GLB (CC BY 4.0, F2A on Sketchfab), compressed from 17 MB to 1.9 MB. The node tree is kept so parts can be animated by name.
- One fixed WebGL stage:
  - studio lighting from Lightformers, so nothing loads from another site
  - bloom, vignette and grain
  - floating dust
- A scroll engine. Lenis and ScrollTrigger share the GSAP ticker. A beat tracker maps the scroll position to keyframed 3D poses, and those poses are unit tested.
- The sections:
  - Hero: SplitText reveal
  - Specs: pinned, three steps
  - Teardown: exploded view with 3D-anchored labels
  - Gallery: horizontal track whose cards skew with scroll velocity
  - Columns: opposing parallax
  - Numbers: counters, and a marquee that follows scroll velocity
  - Outro: CC BY credits
- UI:
  - preloader
  - custom cursor with magnetic buttons
  - progress rail
  - header that hides on scroll
- Mobile and reduced-motion fallbacks.
- Playwright smoke tests on desktop and phone.

### Removed

- The six-component explorer, the pin panel, the component JSON, the loader and the Blender placeholder models.

### Specifications: verification status

The figures on the page come from the Camera Module 2 column of the hardware specification table in the Raspberry Pi camera documentation (<https://www.raspberrypi.com/documentation/accessories/camera.html#hardware-specification>). The site blocks automated fetches, so the table was read through a summarising fetch tool, not word for word.

**TODO:** check these against the live table before publishing:

- Size: about 25 × 24 × 9 mm
- Weight: 3 g
- Still resolution: 8 MP
- Video modes: 1080p47, 1640 × 1232p41 and 640 × 480p206
- Sensor: Sony IMX219, 3280 × 2464
- Image area: 3.68 × 2.76 mm
- Pixel size: 1.12 µm
- Optical size: 1/4"
- Focus: adjustable
- Focal length: 3.04 mm
- Field of view: 62.2° horizontal and 48.8° vertical
- Aperture: F2.0

**Also check:** the summary said the table lists a Sony IMX355 sensor for units made from November 2026. The page shows IMX219, which matches the modelled v2.1 board. If the IMX355 note is real, mention it.

The page also says the board uses MIPI CSI-2 and that the NoIR variant has no IR filter. Both are general Raspberry Pi facts, not taken from the table.

### Open items

- Add the direct Sketchfab URL of the model to the footer and to `public/models/LICENSES.md`. It was not recorded when the file was downloaded.
- In dev only, React StrictMode logs "Attempted to synchronously unmount a root" from drei `<Html>` labels on phone viewports. The production build logs nothing; the e2e tests check this.
