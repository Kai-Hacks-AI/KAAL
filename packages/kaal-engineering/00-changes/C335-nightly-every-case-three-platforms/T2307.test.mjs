// Case engineering/T2307 tests: engineering/F280
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const COVERAGE = join(repo, 'engineering/lanes/coverage.mjs');
export const id = 'engineering/T2307';
export const tests = ['engineering/F280'];
export const title = 'coverage is UNKNOWN for a platform with no observation, a missing Case or a skipped Case, PASS only when every Case has a GREEN or RED result on all three platforms, and RED is reported as a signal';
export async function run() {
  assert.ok(existsSync(COVERAGE), 'engineering/lanes/coverage.mjs does not exist');
  const { judgeCoverage } = await import(COVERAGE);
  const catalog = ['x/T1', 'x/T2'];
  const obs = (tests, complete = true) => ({ complete, tests });
  const ok = (extra = {}) => ({ linux: obs([{ id: 'x/T1', actual: 'GREEN' }, { id: 'x/T2', actual: 'GREEN' }]), macos: obs([{ id: 'x/T1', actual: 'GREEN' }, { id: 'x/T2', actual: 'GREEN' }]), windows: obs([{ id: 'x/T1', actual: 'GREEN' }, { id: 'x/T2', actual: 'GREEN' }]), ...extra });
  assert.equal(judgeCoverage({ catalog, observations: ok() }).verdict, 'PASS');
  const none = ok(); delete none.windows;
  const r1 = judgeCoverage({ catalog, observations: none });
  assert.equal(r1.verdict, 'UNKNOWN'); assert.ok(JSON.stringify(r1).includes('windows'), 'the platform without observation is named');
  const r2 = judgeCoverage({ catalog, observations: ok({ macos: obs([{ id: 'x/T1', actual: 'GREEN' }]) }) });
  assert.equal(r2.verdict, 'UNKNOWN'); assert.deepEqual(r2.platforms.macos.missing, ['x/T2']);
  const r3 = judgeCoverage({ catalog, observations: ok({ linux: obs([{ id: 'x/T1', actual: 'GREEN' }, { id: 'x/T2', actual: 'UNKNOWN', reason: 'skipped' }]) }) });
  assert.equal(r3.verdict, 'UNKNOWN'); assert.deepEqual(r3.platforms.linux.skipped, ['x/T2']);
  const r4 = judgeCoverage({ catalog, observations: ok({ windows: obs([{ id: 'x/T1', actual: 'RED' }, { id: 'x/T2', actual: 'GREEN' }]) }) });
  assert.equal(r4.verdict, 'PASS', 'RED is observed, so coverage is complete');
  assert.deepEqual(r4.platforms.windows.red, ['x/T1'], 'RED is reported as a signal');
  assert.equal(judgeCoverage({ catalog, observations: ok({ linux: obs([{ id: 'x/T1', actual: 'GREEN' }, { id: 'x/T2', actual: 'GREEN' }], false) }) }).verdict, 'UNKNOWN', 'an incomplete run is UNKNOWN');
}
