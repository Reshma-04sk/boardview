# boardview: a 3D scroll teardown of the Raspberry Pi Camera v2.1

A cinematic, scroll-driven product page. One WebGL scene sits behind the page, and scrolling moves the camera through a keyframed story: hero → lens close-up → sensor reveal → connector → exploded view → horizontal gallery → parallax columns → numbers → outro.

## Stack

| Layer   | Tools                                                                                                                      |
| ------- | -------------------------------------------------------------------------------------------------------------------------- |
| App     | Vite, React 19, TypeScript                                                                                                 |
| 3D      | three.js through `@react-three/fiber` and `@react-three/drei`; `@react-three/postprocessing` for bloom, vignette and grain |
| Motion  | GSAP (ScrollTrigger, SplitText) and Lenis smooth scroll, both driven by the GSAP ticker                                    |
| Type    | Space Grotesk (display) and JetBrains Mono (labels), self-hosted with Fontsource                                           |
| Quality | Vitest (unit), Playwright (e2e), ESLint, Prettier                                                                          |

## How the scroll story works

- Each section has `data-beat="n"`. `src/lib/scroll.ts` measures section tops and turns the scroll position into a fractional **beat**: section _n_ at the top of the viewport is beat _n_.
- `src/lib/timeline.ts` holds the **keyframes**: camera position, model rotation and offset, explode amount and rim light strength at given beats. `poseAt(beat)` eases between them.
- `src/scene/PiCamera.tsx` and `src/scene/CameraRig.tsx` read the beat every frame and smooth toward the pose. React never re-renders while you scroll.
- The sticky sections (specs, teardown, gallery) use CSS `position: sticky` rather than GSAP pins, so section tops stay stable for the beat tracker.
- `src/scene/parts.ts` lists which model nodes move in the exploded view and where the 3D labels attach.

To retune a shot, edit `KEYFRAMES` in `src/lib/timeline.ts`. In dev you can try poses live from the console:

```js
__scroll.override = { explode: 1, rot: [0, 1, 0] } // force a pose
__scroll.override = null // back to scroll control
```

Add `?debug` to the URL for orbit controls and axes.

## Setup

```bash
npm install
npm run dev          # http://localhost:5173
```

## Scripts

| Command                   | What it does                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------- |
| `npm run dev`             | Start the dev server                                                                   |
| `npm run build`           | Type-check and build for production                                                    |
| `npm run preview`         | Serve the production build                                                             |
| `npm test`                | Vitest unit tests (timeline, beat mapping, easing)                                     |
| `npm run e2e`             | Playwright smoke tests on desktop and phone. Uses your installed Chrome for GPU WebGL. |
| `npm run lint`            | ESLint                                                                                 |
| `npm run format`          | Prettier                                                                               |
| `npm run models:compress` | Compress GLBs in `public/models` (meshopt and WebP) and check the 5 MB budget          |

## Accessibility and performance

- `prefers-reduced-motion`: no smooth scroll, no text splitting or counters, and the gallery stacks vertically.
- Phones (under 768 px): no postprocessing, lower pixel ratio, the board framed above the copy, and the gallery as a vertical list.
- three.js loads in its own chunk behind the preloader. If WebGL is unavailable, a static gradient replaces the scene and all text stays readable.
- The model is 1.9 MB, down from 17 MB, with node names kept for the explode.

## Model and data

- The model is "Raspberry Pi Cam V2.1" by F2A on Sketchfab, under CC BY 4.0. Attribution is in the page footer and in `public/models/LICENSES.md`.
- Specifications come from the Raspberry Pi camera documentation. See `CHANGELOG.md` for their verification status.
