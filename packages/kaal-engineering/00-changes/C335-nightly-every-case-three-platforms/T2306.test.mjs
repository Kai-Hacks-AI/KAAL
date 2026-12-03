// Case engineering/T2306 tests: engineering/F280
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
export const id = 'engineering/T2306';
export const tests = ['engineering/F280'];
export const title = 'the one platform configuration lists linux, macos and windows with runners and scope every-case, and Guard declares both Platform-Observation and Platform-Coverage as CI checks running the Control executable';
export async function run() {
  const setup = join(repo, 'engineering/14-operations/controls/platform-coverage.json');
  assert.ok(existsSync(setup), 'engineering/14-operations/controls/platform-coverage.json does not exist');
  const j = JSON.parse(readFileSync(setup, 'utf8'));
  assert.equal(j.schema, 'kaal-engineering/platform-coverage@1');
  assert.deepEqual(j.platforms.map((p) => p.name).sort(), ['linux', 'macos', 'windows']);
  for (const p of j.platforms) assert.ok(typeof p.runner === 'string' && p.runner.length > 0, `${p.name}: a runner`);
  assert.equal(j.scope, 'every-case');
  assert.ok(existsSync(join(repo, 'engineering/14-operations/controls/platform-coverage.mjs')), 'the Control executable does not exist');
  for (const name of ['Platform-Observation', 'Platform-Coverage']) {
    const decl = join(repo, `.kaal/config/guard/${name}.md`);
    assert.ok(existsSync(decl), `${name}.md does not exist`);
    const t = readFileSync(decl, 'utf8');
    assert.match(t, /^type: Guard\/Check$/m);
    assert.match(t, /^command: .*engineering\/14-operations\/controls\/platform-coverage\.mjs/m);
    assert.match(t, /^runs: \[[^\]]*\bci\b[^\]]*\]$/m);
  }
}
