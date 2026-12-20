# SILICON / Hardware Explorer

An immersive WebGL scroll story: the visitor assembles a working IoT system from real ECE hardware, one chapter at a time. Design brief and build plan: [`docs/BRIEF.md`](docs/BRIEF.md).

## Status

| Phase | Scope                                                             | State    |
| ----- | ----------------------------------------------------------------- | -------- |
| 1     | Brief                                                             | Done     |
| 2     | Scaffold, preloader, hero, nav, menu, curtain, HUD, cursor, sound | **Done** |
| 3     | Ch 2–5: brains, teardown, senses, motion                          | Next     |
| 4     | Ch 6–10: wiring, talk, fundamentals, projects, power-on           | –        |
| 5     | Polish and datasheet verification                                 | –        |
| 6     | Performance (Lighthouse, LOD, KTX2)                               | –        |

Chapters 2–10 render as labelled placeholders, so navigation, the menu and the camera path already work end to end.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · React Three Fiber + drei · @react-three/postprocessing · GSAP (ScrollTrigger, SplitText) · Lenis · Framer Motion (menu, curtain, magnetic controls). Archivo Expanded + JetBrains Mono through `next/font`.

## How it fits together

- `src/app/page.tsx` server-renders every chapter as a real `<section data-beat>`. The page reads, indexes and works without WebGL.
- `src/components/Experience.tsx` is the client shell: Lenis, the beat tracker, the stage and the UI chrome.
- `src/lib/scroll.ts` turns the scroll position into a fractional **beat** (chapter _n_ at the top of the viewport is beat _n_). The stage reads only the beat.
- `src/components/stage/path.ts` holds the camera **shots** per beat (position, target, fov), eased with quart in-out and damped per frame in `CameraRig`.
- Each chapter is a **station** in one world (`src/components/stage/stations/`). One world unit is 10 mm, and `useBoard` scales every GLB to its real size from the manifest.
- `src/lib/store.ts` is a tiny store for rare UI events (hovered part, sound, menu, curtain). Per-frame values stay in `scrollState`, outside React.

Dev helpers: `__scroll.beat = 2.5` in the console moves the story.

## Models

`npm run models` reads the Sketchfab GLBs from `~/Downloads` (or a path argument). It compresses them (meshopt, WebP textures, node names kept) into `public/models/` and writes `manifest.json` with real sizes and CC BY credits. The site footer is generated from that manifest. See `public/models/LICENSES.md`.

## Scripts

| Command                              | What it does                                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`                        | Dev server on http://localhost:3000                                                                                |
| `npm run build` / `npm start`        | Production build and server                                                                                        |
| `npm test`                           | Vitest: beat mapping, easing, camera path                                                                          |
| `npm run e2e`                        | Playwright on desktop and phone in installed Chrome: boot, every chapter, menu jump, reduced motion, clean console |
| `npm run lint` / `npm run typecheck` | ESLint (with Next rules) / TypeScript                                                                              |
| `npm run models`                     | Rebuild models and the manifest                                                                                    |

## Content rules

Every hardware number on the site must be listed in `src/content/sources.ts` with its source URL. Unverified numbers are flagged there and in `CHANGELOG.md`. Personal links live in `src/content/profile.ts`; replace the `[ADD]` values before publishing.
