/**
 * Runs the ZOOLI reward-logic checks (`npm run check`).
 *
 * The checks are TypeScript, so esbuild bundles them to a throwaway CJS file
 * first and Node runs that. No test framework and no extra dependency.
 */
import { buildSync } from 'esbuild'
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'node_modules/.cache/zooli-check.cjs')

mkdirSync(dirname(out), { recursive: true })

buildSync({
  entryPoints: [resolve(root, 'src/state/__checks__/rewards.check.ts')],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: out,
  logLevel: 'warning',
})

const run = spawnSync(process.execPath, [out], { stdio: 'inherit' })
process.exit(run.status ?? 1)
