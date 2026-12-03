// Case engineering/T2307 tests: engineering/F280
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
const repo = new URL(import.meta.url).pathname.split('/packages/')[0];
const CONTROL = join(repo, 'engineering/14-operations/controls/platform-coverage.mjs');
export const id = 'engineering/T2307';
export const tests = ['engineering/F280'];
export const title = 'Verify Platform Coverage is PASS only for intact observations of one revision and run with every expected Case GREEN on the three platforms, REPORT naming a RED Case, and UNKNOWN for a missing, non-intact, differing or incomplete observation, including a Case omitted on all platforms';
export async function run() {
  assert.ok(existsSync(CONTROL), 'engineering/14-operations/controls/platform-coverage.mjs does not exist');
  const { judgeCoverage } = await import(CONTROL);
  const doc = (observed, over = {}) => ({ observed, evidence: { revision: 'r1', expectedRevision: 'r1', run: 'n1', catalog: { complete: true, findings: [], unobservable: [] }, execution: { complete: true, problems: [] }, ...over } });
  const G = { 'x/T1': 'GREEN', 'x/T2': 'GREEN' };
  const expected = ['x/T1', 'x/T2'];
  const all = (extra = {}) => ({ linux: doc(G), macos: doc(G), windows: doc(G), ...extra });
  const platforms = ['linux', 'macos', 'windows'];
  const j = (observations, exp = expected) => judgeCoverage({ platforms, expected: exp, observations });
  assert.equal(j(all()).verdict, 'PASS');
  const red = j(all({ windows: doc({ ...G, 'x/T1': 'RED' }) }));
  assert.equal(red.verdict, 'REPORT', 'coverage never disguises a RED Case as PASS');
  assert.deepEqual(red.platforms.windows.red, ['x/T1'], 'the RED Case is named per platform');
  const none = all(); delete none.macos;
  const r1 = j(none);
  assert.equal(r1.verdict, 'UNKNOWN'); assert.ok(JSON.stringify(r1).includes('macos'));
  assert.equal(j(all({ linux: doc(G, { catalog: { complete: false, findings: [], unobservable: ['a'] } }) })).verdict, 'UNKNOWN', 'a non-intact observation is UNKNOWN');
  assert.equal(j(all({ windows: doc(G, { revision: 'r2', expectedRevision: 'r2' }) })).verdict, 'UNKNOWN', 'another revision is UNKNOWN');
  assert.equal(j(all({ windows: doc(G, { run: 'n2' }) })).verdict, 'UNKNOWN', 'another run is UNKNOWN');
  assert.equal(j(all({ macos: doc({ 'x/T1': 'GREEN' }) })).verdict, 'UNKNOWN', 'a Case missing on a platform is UNKNOWN');
  assert.equal(j(all({ linux: doc({ ...G, 'x/T2': 'UNKNOWN' }) })).verdict, 'UNKNOWN', 'a Case that did not run is UNKNOWN');
  assert.equal(j(all({ linux: doc(G, { execution: { complete: false, problems: ['a file did not run'] } }) })).verdict, 'UNKNOWN', 'an incomplete execution is UNKNOWN');
  const omitted = j(all(), ['x/T1', 'x/T2', 'x/T3']);
  assert.equal(omitted.verdict, 'UNKNOWN', 'a Case of the expected catalog omitted on all platforms is UNKNOWN');
  assert.ok(JSON.stringify(omitted).includes('x/T3'));
}
