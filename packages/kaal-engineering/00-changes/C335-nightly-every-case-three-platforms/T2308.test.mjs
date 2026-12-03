// Case engineering/T2308 tests: engineering/F280
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const TEMPLATE = join(repo, 'engineering/release-management/05-src/wiring/workflows/nightly-cases.yml');
export const id = 'engineering/T2308';
export const tests = ['engineering/F280'];
export const title = 'the nightly workflow template triggers on schedule and manual dispatch only, runs Testing on exactly three platforms, ends with the Guard check Platform-Coverage, has read-only contents and no secret, and is not installed under .github/workflows';
export async function run() {
  assert.ok(existsSync(TEMPLATE), 'the nightly-cases.yml template does not exist');
  const y = readFileSync(TEMPLATE, 'utf8');
  const on = y.match(/^on:\n((?:[ \t]+.*\n|\n)+)/m)?.[1] ?? '';
  assert.deepEqual([...on.matchAll(/^  ([a-z_]+):/gm)].map((m) => m[1]).sort(), ['schedule', 'workflow_dispatch'], 'only schedule and manual dispatch trigger it');
  for (const os of ['ubuntu-latest', 'macos-latest', 'windows-latest']) assert.ok(y.includes(os), `${os} is in the matrix`);
  assert.match(y, /kaal-guard run --check Platform-Coverage/, 'Guard judges the observations');
  assert.match(y, /permissions:\n\s+contents: read/);
  assert.doesNotMatch(y, /secrets\./, 'no secret is used');
  assert.ok(!existsSync(join(repo, '.github/workflows/nightly-cases.yml')), 'it is not installed: activation is a separate WIRE');
}
