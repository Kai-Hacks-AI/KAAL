// The built package is what GUIDES verifies and ships, so the Cases run it, never the source. Permanent evidence: it stays when a Change closes.
// The package builds itself (`npm run build`, its own locked compiler), so nothing outside this package is needed.
// KAAL_GUIDES_DIST names a `dist` that was already built. Without it, the first use builds this package's own `dist`.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../../../', import.meta.url));

let dist: string | undefined;

export function builtPackage(): string {
  if (dist) return dist;
  const supplied = process.env.KAAL_GUIDES_DIST;
  if (supplied) {
    if (!existsSync(join(supplied, 'skills', 'kaal-guides', 'scripts'))) throw new Error(`KAAL_GUIDES_DIST is not a built package: ${supplied}`);
    return (dist = supplied);
  }
  const { NODE_TEST_CONTEXT: _context, ...env } = process.env;
  const run = spawnSync('npm', ['run', 'build'], { cwd: packageRoot, encoding: 'utf8', env, shell: process.platform === 'win32' });
  if (run.status !== 0) throw new Error(`npm run build failed: ${(run.stderr || run.stdout).trim()}`);
  return (dist = join(packageRoot, 'dist'));
}

export const builtSkill = (): string => join(builtPackage(), 'skills', 'kaal-guides');
export const builtCommand = (): string => join(builtSkill(), 'scripts', 'kaal-guides.js');
