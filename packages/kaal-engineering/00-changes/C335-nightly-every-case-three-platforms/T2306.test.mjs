// Case engineering/T2306 tests: engineering/F280
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
export const id = 'engineering/T2306';
export const tests = ['engineering/F280'];
export const title = 'the consumer setup names exactly linux, macos and windows with scope every-case, and Guard declares Verify Platform Coverage as a check that runs the Control executable in CI';
export async function run() {
  const setup = join(repo, 'engineering/14-operations/controls/platform-coverage.json');
  assert.ok(existsSync(setup), 'engineering/14-operations/controls/platform-coverage.json does not exist');
  const j = JSON.parse(readFileSync(setup, 'utf8'));
  assert.equal(j.schema, 'kaal-engineering/platform-coverage@1');
  assert.deepEqual([...j.platforms].sort(), ['linux', 'macos', 'windows']);
  assert.equal(j.scope, 'every-case');
  assert.ok(existsSync(join(repo, 'engineering/controls/platform-coverage.mjs')), 'the Control executable does not exist');
  const decl = join(repo, '.kaal/config/guard/Platform-Coverage.md');
  assert.ok(existsSync(decl), '.kaal/config/guard/Platform-Coverage.md does not exist');
  const t = readFileSync(decl, 'utf8');
  assert.match(t, /^type: Guard\/Check$/m);
  assert.match(t, /^command: .*engineering\/controls\/platform-coverage\.mjs/m);
  assert.match(t, /^runs: \[[^\]]*\bci\b[^\]]*\]$/m);
}
