// Case foundation/T2184 tests: foundation/C311 authorises no migration
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const FINDINGS = join(repo, 'packages/kaal-foundation/00-changes/C311-maturity-assessment/findings.json');
const load = () => {
  assert.ok(existsSync(FINDINGS), 'findings.json is not delivered yet (held RED until the DO writes it)');
  return JSON.parse(readFileSync(FINDINGS, 'utf8'));
};
import { execFileSync } from 'node:child_process';
export const id = 'foundation/T2184';
export const tests = ['foundation/C311'];
export const title = 'the Change touches only its own folder and leaves Foundation unchanged';
export async function run() {
  load();
  const pkg = JSON.parse(readFileSync(join(repo, 'packages/kaal-foundation/package.json'), 'utf8'));
  assert.equal(pkg.dependencies, undefined, 'Foundation gained a dependency');
  const { sha256 } = await import(join(repo, 'packages/kaal-foundation/lib/sha256.mjs'));
  assert.equal(sha256(new TextEncoder().encode('abc')), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  const base = process.env.KAAL_BASE_REF ?? 'origin/main';
  const changed = execFileSync('git', ['diff', '--name-only', base + '...HEAD'], { cwd: repo, encoding: 'utf8' }).split('\n').filter(Boolean);
  const stray = changed.filter((p) => !p.startsWith('packages/kaal-foundation/00-changes/C311-'));
  assert.deepEqual(stray, [], 'files outside the Change folder differ from the base');
}
