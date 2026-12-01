// Case testing/T439 tests: testing/F186
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)).split(/[\\/]engineering[\\/]/)[0]);
const root = process.env.KAAL_LOCK_ROOT ? resolve(process.env.KAAL_LOCK_ROOT) : repo;

// Dependabot alert 4: glob >= 13.0.5 and <= 14.0.5 (first patched 14.0.6). The range is data here; a later advisory is a later Change.
const ADVISORY = { name: 'glob', from: [13, 0, 5], to: [14, 0, 5] };

const parse = (v) => { const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(String(v)); return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null; };
const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
const inAdvisory = (v) => cmp(v, ADVISORY.from) >= 0 && cmp(v, ADVISORY.to) <= 0;
/** ^M.m.p: at least M.m.p and below (M+1).0.0. Anything else is unknown. */
const caret = (range) => { const m = /^\^(\d+)\.(\d+)\.(\d+)$/.exec(String(range)); return m ? { min: [Number(m[1]), Number(m[2]), Number(m[3])], next: [Number(m[1]) + 1, 0, 0] } : null; };

export const id = 'testing/T439';
export const tests = ['testing/F186'];
export const title = 'testing/F186 the lock resolves every glob outside the advisory range, each minimatch a glob uses satisfies what that glob declares, and the root overrides pin nothing below';

export async function run() {
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const found = [];
  const globs = Object.entries(lock.packages).filter(([k]) => k === 'node_modules/glob' || k.endsWith('/node_modules/glob'));
  assert.ok(globs.length > 0, 'the lock has no glob entry: the advisory check would be vacuous');

  for (const [path, entry] of globs) {
    const v = parse(entry.version);
    if (!v) { found.push(`${path} ${entry.version}: not a plain x.y.z version, unknown`); continue; }
    if (inAdvisory(v)) found.push(`${path} ${entry.version}: inside the advisory range >= 13.0.5 and <= 14.0.5`);
    const wanted = entry.dependencies?.minimatch;
    if (wanted === undefined) continue;
    const range = caret(wanted);
    if (!range) { found.push(`${path} declares minimatch ${wanted}: not a caret range, unknown`); continue; }
    const mini = lock.packages[`${path}/node_modules/minimatch`] ?? lock.packages['node_modules/minimatch'];
    const m = mini && parse(mini.version);
    if (!m) { found.push(`${path} declares minimatch ${wanted} and the lock resolves none readable`); continue; }
    if (cmp(m, range.min) < 0 || cmp(m, range.next) >= 0) found.push(`${path} declares minimatch ${wanted} and the lock resolves ${mini.version}`);
    const o = pkg.overrides?.minimatch;
    if (typeof o === 'string') {
      const ov = parse(o);
      if (!ov) found.push(`overrides.minimatch ${o}: not a plain x.y.z version, unknown`);
      else if (cmp(ov, range.min) < 0) found.push(`overrides.minimatch ${o} is below ${wanted}, which ${path} declares`);
    }
  }
  const og = pkg.overrides?.glob;
  if (typeof og === 'string') {
    const ov = parse(og);
    if (!ov) found.push(`overrides.glob ${og}: not a plain x.y.z version, unknown`);
    else if (inAdvisory(ov)) found.push(`overrides.glob ${og}: inside the advisory range >= 13.0.5 and <= 14.0.5`);
  }
  assert.deepEqual(found, [], `the lock or the overrides break the requirement:\n${found.join('\n')}`);
}
