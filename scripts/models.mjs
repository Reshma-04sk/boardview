// Model pipeline: compress every source GLB into public/models and write manifest.json.
//
// Usage: node scripts/models.mjs [sourceDir]   (default: ~/Downloads)
//
// Adding a part: drop its .glb in the source folder, run this script, then add one
// registry entry in src/content/registry/ whose `model.glb` is the id printed here.
//
// For every GLB it
//  1. derives a clean kebab-case id from the file name (ALIASES shortens noisy names),
//  2. reads the Sketchfab credit (author, licence, source URL) embedded in the file,
//  3. converts legacy spec/gloss materials to metal/rough (three.js dropped support),
//  4. compresses geometry with meshopt and textures to WebP (KTX2 needs `toktx`),
//  5. keeps the node tree (no join / flatten / instance / palette), because parts are
//     animated and labelled by node name,
//  6. writes public/models/manifest.json and checks the size budget.
// Real-world sizes are NOT here: they live in the registry next to the specs.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'models')
const cli = join(root, 'node_modules', '@gltf-transform', 'cli', 'bin', 'cli.js')
const sourceDir = process.argv[2] ?? join(homedir(), 'Downloads')
const BUDGET_BYTES = 12 * 1024 * 1024

/** Source file name (without .glb) → clean id. Anything not listed is kebab-cased automatically. */
const ALIASES = {
  raspberry_pi_zero: 'pi-zero',
  'arduino_uno_-_low_poly': 'arduino-uno',
  arduino_nano_v3_mini_usb_download_free: 'arduino-nano',
  arduino_nano_servo_shield: 'nano-servo-shield',
  'raspberry_pi_cam_v2.1': 'pi-cam',
  'camera_shield_esp32-cam__wemos_d1_mini': 'esp32-cam-shield',
  dht22_temperature_sensor_module: 'dht22',
  display_oled_128x64: 'oled-128x64',
}

/** Per-model simplification ratio for meshes that are far denser than the web needs. */
const SIMPLIFY = { 'pi-zero': 0.6, 'pi-cam': 0.5, breadboard: 0.5, 'servo-sg90': 0.5 }

const kebab = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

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

const run = (args) => execFileSync(process.execPath, [cli, ...args], { stdio: 'inherit' })

mkdirSync(outDir, { recursive: true })
const files = readdirSync(sourceDir).filter((f) => f.toLowerCase().endsWith('.glb'))
const manifest = []

for (const file of files) {
  const base = file.slice(0, -4)
  const id = ALIASES[base] ?? kebab(base)
  const input = join(sourceDir, file)
  const output = join(outDir, `${id}.glb`)
  const json = readGlbJson(input)
  const extras = json.asset?.extras ?? {}

  // Step 3: legacy materials. Convert into a temp file first, then optimise that.
  let src = input
  const tmp = join(tmpdir(), `silicon-${id}.glb`)
  if ((json.extensionsUsed ?? []).includes('KHR_materials_pbrSpecularGlossiness')) {
    run(['metalrough', input, tmp])
    src = tmp
  }

  const args = ['optimize', src, output, '--compress', 'meshopt', '--texture-compress', 'webp']
  args.push('--texture-size', '1024', '--join', 'false', '--flatten', 'false')
  args.push('--instance', 'false', '--palette', 'false')
  if (SIMPLIFY[id]) args.push('--simplify-ratio', String(SIMPLIFY[id]), '--simplify-error', '0.0005')
  else args.push('--simplify', 'false')
  run(args)
  if (existsSync(tmp)) rmSync(tmp)

  const author = splitCredit(extras.author)
  const license = splitCredit(extras.license)
  manifest.push({
    id,
    file,
    url: `/models/${id}.glb`,
    bytes: statSync(output).size,
    credit: {
      title: extras.title ?? id,
      author: author.name,
      authorUrl: author.url,
      license: license.name,
      licenseUrl: license.url,
      source: extras.source ?? null,
    },
  })
  console.log(`${id.padEnd(20)} ${(statSync(input).size / 1e6).toFixed(2)} MB -> ${(statSync(output).size / 1e6).toFixed(2)} MB`)
}

manifest.sort((a, b) => a.id.localeCompare(b.id))
writeFileSync(join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
const total = manifest.reduce((sum, m) => sum + m.bytes, 0)
console.log(`${manifest.length} models, total ${(total / 1024 / 1024).toFixed(2)} MB (budget 12 MB)`)
if (total > BUDGET_BYTES) throw new Error('Model budget exceeded')
