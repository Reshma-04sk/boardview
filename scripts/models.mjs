// Model pipeline: compress the source GLBs into public/models and write manifest.json.
//
// Usage: node scripts/models.mjs [sourceDir]   (default: ~/Downloads)
//
// For every model listed below it
//  1. reads the Sketchfab credit (author, licence, source URL) embedded in the GLB,
//  2. compresses geometry with meshopt and textures to WebP (KTX2 needs `toktx`,
//     which is not installed; swap `--texture-compress ktx2` in when it is),
//  3. keeps the node tree (no join / flatten / instance / palette), because parts
//     are animated by node name in the exploded views,
//  4. writes public/models/manifest.json and checks the size budget.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'models')
const cli = join(root, 'node_modules', '@gltf-transform', 'cli', 'bin', 'cli.js')
const sourceDir = process.argv[2] ?? join(homedir(), 'Downloads')
const BUDGET_BYTES = 8 * 1024 * 1024

/**
 * `lengthMm` is the board's real longest side, used to put every model on one
 * scale (1 world unit = 10 mm). `approx` marks sizes that depend on the exact
 * board variant the artist modelled.
 */
const MODELS = [
  { id: 'pi-zero', file: 'raspberry_pi_zero.glb', lengthMm: 65, simplify: 0.6 },
  { id: 'arduino-uno', file: 'arduino_uno_-_low_poly.glb', lengthMm: 68.6 },
  { id: 'esp32', file: 'esp32.glb', lengthMm: 51, approx: true },
  { id: 'arduino-nano', file: 'arduino_nano_v3_mini_usb_download_free.glb', lengthMm: 45 },
  { id: 'nano-servo-shield', file: 'arduino_nano_servo_shield.glb', lengthMm: 60, approx: true },
  { id: 'pi-cam', file: 'raspberry_pi_cam_v2.1.glb', lengthMm: 25, simplify: 0.5 },
]

/** Read the JSON chunk of a GLB (no dependencies needed). */
function readGlbJson(path) {
  const buf = readFileSync(path)
  const len = buf.readUInt32LE(12)
  return JSON.parse(buf.subarray(20, 20 + len).toString('utf8'))
}

/** "Name (https://...)" → { name, url } */
function splitCredit(value = '') {
  const m = /^(.*?)\s*\((https?:[^)]+)\)\s*$/.exec(value)
  return m ? { name: m[1], url: m[2] } : { name: value, url: null }
}

mkdirSync(outDir, { recursive: true })
const manifest = []

for (const model of MODELS) {
  const input = join(sourceDir, model.file)
  const output = join(outDir, `${model.id}.glb`)
  if (!existsSync(input)) {
    console.warn(`skip ${model.id}: ${input} not found`)
    continue
  }

  const extras = readGlbJson(input).asset?.extras ?? {}
  const args = [
    cli,
    'optimize',
    input,
    output,
    '--compress',
    'meshopt',
    '--texture-compress',
    'webp',
    '--texture-size',
    '1024',
    '--join',
    'false',
    '--flatten',
    'false',
    '--instance',
    'false',
    '--palette',
    'false',
  ]
  if (model.simplify)
    args.push('--simplify-ratio', String(model.simplify), '--simplify-error', '0.0005')
  else args.push('--simplify', 'false')
  execFileSync(process.execPath, args, { stdio: 'inherit' })

  const author = splitCredit(extras.author)
  const license = splitCredit(extras.license)
  manifest.push({
    id: model.id,
    url: `/models/${model.id}.glb`,
    lengthMm: model.lengthMm,
    approxSize: Boolean(model.approx),
    bytes: statSync(output).size,
    credit: {
      title: extras.title ?? model.id,
      author: author.name,
      authorUrl: author.url,
      license: license.name,
      licenseUrl: license.url,
      source: extras.source ?? null,
    },
  })
  console.log(`${model.id}: ${statSync(input).size} -> ${statSync(output).size} bytes`)
}

writeFileSync(join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
const total = manifest.reduce((sum, m) => sum + m.bytes, 0)
console.log(`Total ${(total / 1024 / 1024).toFixed(2)} MB (budget 8 MB)`)
if (total > BUDGET_BYTES) throw new Error('Model budget exceeded')
