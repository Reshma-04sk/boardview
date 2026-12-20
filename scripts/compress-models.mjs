// Compress every GLB in public/models with meshopt and check the 5 MB total budget.
// Usage: npm run models:compress
import { execFileSync } from 'node:child_process'
import { readdirSync, renameSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, 'public', 'models')
const cli = join(root, 'node_modules', '@gltf-transform', 'cli', 'bin', 'cli.js')
const BUDGET_BYTES = 5 * 1024 * 1024

const glbs = readdirSync(dir).filter((f) => f.endsWith('.glb'))

for (const file of glbs) {
  const input = join(dir, file)
  const tmp = join(dir, file.replace(/\.glb$/, '.tmp.glb'))
  const before = statSync(input).size
  // Keep the node tree intact (no join, flatten, instance or palette): the scene animates
  // named nodes such as cam3 (lens) and BOARD_10 (connector) for the exploded view.
  execFileSync(
    process.execPath,
    [
      cli,
      'optimize',
      input,
      tmp,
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
    ],
    { stdio: 'inherit' },
  )
  renameSync(tmp, input)
  const after = statSync(input).size
  console.log(`${file}: ${before} -> ${after} bytes`)
}

const total = readdirSync(dir)
  .filter((f) => f.endsWith('.glb'))
  .reduce((sum, f) => sum + statSync(join(dir, f)).size, 0)

console.log(`Total model size: ${(total / 1024 / 1024).toFixed(2)} MB (budget 5 MB)`)
if (total > BUDGET_BYTES) {
  throw new Error('Model budget exceeded: total is over 5 MB')
}
