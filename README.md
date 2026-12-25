# SILICON / Hardware Explorer

An immersive WebGL scroll story: the visitor assembles a working IoT system from real ECE hardware, one chapter at a time. Design brief and build plan: [`docs/BRIEF.md`](docs/BRIEF.md).

## Status

| Phase | Scope                                                             | State    |
| ----- | ----------------------------------------------------------------- | -------- |
| 1     | Brief                                                             | Done     |
| 2     | Scaffold, preloader, hero, nav, menu, curtain, HUD, cursor, sound | Done     |
| 3     | Ch 2–5: brains, teardown, senses, motion                          | Done     |
| 4     | Ch 6–10: wiring, talk, fundamentals, projects, power-on           | Done     |
| 5     | Polish, datasheet verification, deployment readiness              | Done     |
| 6     | Performance (Lighthouse, lazy stations, shader precompile)        | **Done** |

## Pages

- `/`: the scroll story, all ten chapters:
  - 01 Hero: the real Pi Zero.
  - 02 Brains: a turntable with a split-flap spec board, and the MPU/MCU software stack.
  - 03 Teardown: an x-ray clipping-plane scan, then an explode with callouts.
  - 04 Senses: sensors dock on a breadboard, and HC-SR04 sonar rings bounce off a wall you move by scrolling.
  - 05 Motion: scroll drives the SG90 angle while a live PWM scope plots it, then the motor duty ramps and the relay closes.
  - 06 Wiring: jumpers lay themselves from the HC-SR04's breadboard strip to the Uno in netlist order, then a USB cable to the Pi Zero; when the circuit closes, current particles run along every wire. Hovering a wire or a netlist row highlights both.
  - 07 Talk: five radios key up in turn with shader rings (the GPS receiver's rings travel inward), and packets hop to an ESP32 gateway and up to a cloud. A log-frequency spectrum chart shows where each one lives; its table is the chart's table view.
  - 08 Fundamentals: an infinite gallery of R, C, BJT, 555, op-amp and 7805, each with its symbol and governing law. It drifts, follows scroll velocity and leans with it, and can be dragged.
  - 09 Projects: four build sheets in an asymmetric bento, with block diagrams drawn from registry parts and hover tilt.
  - 10 Power On: the whole build lights LED by LED as the outro scrolls, the floor's current pulses restart from it, and the camera pulls back. Name and links from `profile.ts`.
- `/explore`: the 3D parts library, with search, category filters and live previews for every part. One canvas draws all the previews through drei `<View>`, so they share a single WebGL context.
- `/explore/[id]`: the inspect view, with a shared-element transition from the tile. It offers:
  - orbit and zoom
  - an exploded view
  - pins linked both ways to the pinout list
  - specs, with † on unverified values
  - how it works, a typical circuit (netlist) and code with a copy button
  - "pairs well with" links
  - sources
- `/explore/compare?a=&b=`: two boards side by side; rows that differ are marked.

## Component registry

`src/content/registry/` holds one `Part` object per component (32 parts): specs, pinout, how it works, circuit, code, pairs-with and sources. `registry.test.ts` checks that every GLB in the manifest has an entry and that every cross-link resolves.

**Adding a part:**

1. Drop its `.glb` into the source folder.
2. Run `npm run models`. It prints a clean id.
3. Add one `Part` object to the right category file, with `model: { kind: 'glb', glb: '<id>', lengthMm }`.

Parts without a GLB use `model: { kind: 'procedural', builder }`. The builders live in `src/components/parts/procedural.ts`, at real millimetre sizes, with pin meshes tagged so pin markers sit on the metal.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · React Three Fiber + drei · @react-three/postprocessing · GSAP (ScrollTrigger, SplitText) · Lenis · Framer Motion (menu, curtain, magnetic controls). Archivo Expanded + JetBrains Mono through `next/font`.

## How it fits together

- `src/app/page.tsx` server-renders every chapter as a real `<section data-beat>`. The page reads, indexes and works without WebGL.
- `src/components/Experience.tsx` is the client shell: Lenis, the beat tracker, the stage and the UI chrome.
- `src/lib/scroll.ts` turns the scroll position into a fractional **beat** (chapter _n_ at the top of the viewport is beat _n_). The stage reads only the beat.
- `src/components/stage/path.ts` holds the camera **shots** per beat (position, target, fov), eased with quart in-out and damped per frame in `CameraRig`.
- Each chapter is a **station** in one world (`src/components/stage/stations/`). One world unit is 10 mm, and `useBoard` scales every GLB to its real size from the manifest.
- `src/lib/store.ts` is a tiny store for rare UI events (hovered part, sound, menu, curtain). Per-frame values stay in `scrollState`, outside React.

- Stations mount lazily (`Nearby`): each one the first time the story comes within about a chapter of it. Their shaders then compile in the background (`Precompile`, `compileAsync`) before they are first drawn, so boot only pays for the hero. Once the hero is up, the remaining GLBs are prefetched into the HTTP cache when the browser is idle.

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

## Deploying

**Vercel** is the recommended host. This is a Next.js App Router site that prerenders every page (the story, the library, compare and one page per part), plus static GLBs. Vercel builds it with no configuration and serves it from its CDN. Render also works, as a Node web service (`npm ci && npm run build`, then `npm start`), but it runs a server for a static site, and its free tier sleeps between visits.

**On Vercel:**

1. Sign in at vercel.com with GitHub, choose **Add New → Project**, and import `Reshma-04sk/boardview`.
2. Keep the detected defaults: framework Next.js, build `next build`, Node from `engines` (≥ 20.9).
3. Deploy. No environment variables are needed: canonical URLs, the sitemap, `robots.txt` and the share image use `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel sets at build time.
4. With a custom domain, set `SITE_URL=https://your.domain` and redeploy, because these URLs are fixed at build time.

Every later push to `main` redeploys automatically, and pull requests get preview URLs.

## Content rules

Every hardware number on the site must be listed in `src/content/sources.ts` with its source URL. Unverified numbers are flagged there and in `CHANGELOG.md`. Personal details live in `src/content/profile.ts`. The GitHub handle stands in for a name. LinkedIn, resume, email and the repo link are `null` and stay hidden until you set them. Set `repo` only once the GitHub repo is public.
