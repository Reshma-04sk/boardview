# boardview: 3D ECE Component Explorer

A portfolio site with an interactive 3D explorer for electronics components. The 3D is used only for hardware components. Project pages are plain 2D cards.

- Hero with one slowly rotating 3D board
- Component Explorer: rotate, zoom, show labels, explode view, and click pins for their function and voltage range
- Projects as 2D cards from `src/data/projects.json`
- About and Contact

## Stack

Vite, React, and TypeScript. three.js through `@react-three/fiber` and `@react-three/drei`. Vitest for unit tests, Playwright for the smoke test, and ESLint and Prettier for code quality. Models are built in Blender.

## Setup

```bash
npm install
npm run dev          # local dev server
```

## Scripts

| Command                   | What it does                                                            |
| ------------------------- | ----------------------------------------------------------------------- |
| `npm run dev`             | Start the dev server                                                    |
| `npm run build`           | Type-check and build for production                                     |
| `npm run preview`         | Serve the production build                                              |
| `npm test`                | Run the Vitest unit tests                                               |
| `npm run e2e`             | Run the Playwright smoke test (builds and serves the app first)         |
| `npm run lint`            | Run ESLint                                                              |
| `npm run format`          | Format all files with Prettier                                          |
| `npm run models:compress` | Compress GLBs in `public/models` with meshopt and check the 5 MB budget |

## Adding a component

1. **Data.** Create `src/data/components/<id>.json` with these fields:
   - `id`, `name`, `category`, `summary`
   - `model` (path under `/models/`) and `placeholder` (true or false)
   - `staticImage` (path under `/images/`, used when WebGL is unavailable)
   - `parts`: each has `name`, `position`, and `explodedOffset` (in cm). Names must match the GLB node names.
   - `pins`: each has `number` (or `null`), `name`, `function`, `voltageMin`, `voltageMax`, `source`, and `anchor`.
   - `sourceUrl`
2. **Pin values.** Take functions and voltage ranges from the manufacturer datasheet. Put the datasheet URL in `sourceUrl` and each pin's `source`. If you cannot verify a value, set it to `null` and note it in `CHANGELOG.md`. Never guess electrical values.
3. **Model.** Add the component to the `SHAPES` table in `scripts/blender/build_placeholders.py` and run it, or export a licensed GLB to `public/models/<id>.glb`. Then run `npm run models:compress`.
4. **Static image.** Add `public/images/<id>.svg`.
5. **Check.** Run `npm test` and `npm run build`. The loader rejects invalid data and reports the field path.

## Model licenses

Every model and its source are listed in `public/models/LICENSES.md`. Only add models whose license allows reuse, and record the author and source before adding the file. If no licensed model exists for a component, build a placeholder in Blender and label it "placeholder" in the JSON and in `LICENSES.md`.

### Building placeholders in Blender

Blender 5.3 is used headless:

```bash
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup --python scripts/blender/build_placeholders.py
npm run models:compress
```

## Personal details

Replace the placeholders in `src/data/site.ts` (name, title, email, intro). Add real projects to `src/data/projects.json`. Only projects with a real link or result are shown, and any text marked `[ADD]` hides the project.

## Deploy to Vercel

1. Push the repository to GitHub.
2. In Vercel, choose "Add New Project" and import the repository.
3. Use these settings, which Vercel usually detects for Vite:
   - Framework preset: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
4. Deploy. Later pushes to the main branch redeploy automatically.

## Known gaps

See `CHANGELOG.md` for placeholder models and pin values that are still `null`.
