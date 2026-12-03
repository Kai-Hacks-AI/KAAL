// Case engineering/T2307 tests: engineering/F280
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const CONTROL = join(repo, 'engineering/controls/platform-coverage.mjs');
export const id = 'engineering/T2307';
export const tests = ['engineering/F280'];
export const title = 'Verify Platform Coverage is PASS only for intact observations of one revision and run that cover every Case on the three platforms, and UNKNOWN for a missing, non-intact, differing or incomplete observation';
export async function run() {
  assert.ok(existsSync(CONTROL), 'engineering/controls/platform-coverage.mjs does not exist');
  const { judgeCoverage } = await import(CONTROL);
  const doc = (observed, over = {}) => ({ observed, evidence: { revision: 'r1', expectedRevision: 'r1', run: 'n1', catalog: { complete: true, findings: [], unobservable: [] }, execution: { complete: true, problems: [] }, ...over } });
  const G = { 'x/T1': 'GREEN', 'x/T2': 'GREEN' };
  const all = (extra = {}) => ({ linux: doc(G), macos: doc(G), windows: doc(G), ...extra });
  const platforms = ['linux', 'macos', 'windows'];
  assert.equal(judgeCoverage({ platforms, observations: all() }).verdict, 'PASS');
  const red = judgeCoverage({ platforms, observations: all({ windows: doc({ ...G, 'x/T1': 'RED' }) }) });
  assert.equal(red.verdict, 'PASS', 'RED is observed, so coverage holds');
  assert.deepEqual(red.platforms.windows.red, ['x/T1'], 'RED is reported as a signal');
  const none = all(); delete none.macos;
  const r1 = judgeCoverage({ platforms, observations: none });
  assert.equal(r1.verdict, 'UNKNOWN'); assert.ok(JSON.stringify(r1).includes('macos'));
  assert.equal(judgeCoverage({ platforms, observations: all({ linux: doc(G, { catalog: { complete: false, findings: [], unobservable: ['a'] } }) }) }).verdict, 'UNKNOWN', 'a non-intact observation is UNKNOWN');
  assert.equal(judgeCoverage({ platforms, observations: all({ windows: doc(G, { revision: 'r2', expectedRevision: 'r2' }) }) }).verdict, 'UNKNOWN', 'another revision is UNKNOWN');
  assert.equal(judgeCoverage({ platforms, observations: all({ windows: doc(G, { run: 'n2' }) }) }).verdict, 'UNKNOWN', 'another run is UNKNOWN');
  assert.equal(judgeCoverage({ platforms, observations: all({ macos: doc({ 'x/T1': 'GREEN' }) }) }).verdict, 'UNKNOWN', 'a Case missing on a platform is UNKNOWN');
  assert.equal(judgeCoverage({ platforms, observations: all({ linux: doc({ ...G, 'x/T2': 'UNKNOWN' }) }) }).verdict, 'UNKNOWN', 'a Case that did not run is UNKNOWN');
  assert.equal(judgeCoverage({ platforms, observations: all({ linux: doc(G, { execution: { complete: false, problems: ['a file did not run'] } }) }) }).verdict, 'UNKNOWN', 'an incomplete execution is UNKNOWN');
}
