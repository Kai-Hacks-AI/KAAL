// The built package is what GUIDES verifies and ships, so the Cases run it, never the source. Permanent evidence: it stays when a Change closes.
// KAAL_GUIDES_DIST names a `dist` Pick already produced. Without it, the first use runs Pick (PACKAGES' pinned compiler) on this package.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../../../', import.meta.url));
const pick = fileURLToPath(new URL('../../../../kaal-packages/skills/kaal-packages/scripts/kaal-packages.mjs', import.meta.url));

let dist: string | undefined;

export function builtPackage(): string {
  if (dist) return dist;
  const supplied = process.env.KAAL_GUIDES_DIST;
  if (supplied) {
    if (!existsSync(join(supplied, 'package.json'))) throw new Error(`KAAL_GUIDES_DIST is not a built package: ${supplied}`);
    return (dist = supplied);
  }
  const run = spawnSync(process.execPath, [pick, 'pick', packageRoot], { encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`Pick could not build the package: ${(run.stderr || run.stdout).trim()}`);
  const built = (JSON.parse(run.stdout) as { dist?: string }).dist;
  if (!built || !existsSync(join(built, 'package.json'))) throw new Error('Pick reported no built package');
  return (dist = built);
}

export const builtSkill = (): string => join(builtPackage(), 'skills', 'kaal-guides');
export const builtCommand = (): string => join(builtSkill(), 'scripts', 'kaal-guides.js');
