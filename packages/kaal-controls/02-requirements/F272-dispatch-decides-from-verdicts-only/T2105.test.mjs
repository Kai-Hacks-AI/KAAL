// Case controls/T2105 tests: controls/F272
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2105';
export const tests = ['controls/F272'];
export const title = 'dispatch is decided only when every required Control has a PASS for this Work and revision; FAIL, UNKNOWN, missing, stale, contradictory and nothing required never authorize';
const W = { id: 'w1', revision: 'r2' };
const v = (control, verdict, revision = 'r2', work = 'w1') => ({ control, work, revision, verdict });
export async function run() {
  assert.ok(existsSync(join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs')), 'dispatch.mjs is absent');
  const { decideDispatch } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs')).href);
  const d = (required, judgements) => decideDispatch({ work: W, required, judgements, dispatched: [] });
  const go = d(['A', 'B'], [v('A', 'PASS'), v('B', 'PASS')]);
  assert.equal(go.act, 'dispatch'); assert.equal(go.work, 'w1'); assert.equal(go.revision, 'r2');
  const no = (r, cause, controls) => { assert.equal(r.act, 'no-act'); assert.equal(r.cause, cause); if (controls) assert.deepEqual(r.controls, controls); };
  no(d(['A', 'B'], [v('A', 'PASS'), v('B', 'FAIL')]), 'refused', ['B']);
  no(d(['A', 'B'], [v('A', 'PASS'), v('B', 'UNKNOWN')]), 'unknown', ['B']);
  no(d(['A', 'B'], [v('A', 'PASS')]), 'unknown', ['B']);
  no(d(['A'], [v('A', 'MAYBE')]), 'unknown', ['A']);
  no(d(['A'], [v('A', 'PASS'), v('A', 'FAIL')]), 'unknown', ['A']);
  no(d(['A'], [v('A', 'PASS', 'r1')]), 'stale', ['A']);
  no(d(['A'], [v('A', 'PASS', 'r2', 'other')]), 'unknown', ['A']);
  no(d(['A'], [v('Z', 'PASS')]), 'unknown', ['A']);
  no(d([], [v('A', 'PASS')]), 'nothing-required');
  no(d(['A', 'B'], [v('A', 'FAIL'), v('B', 'UNKNOWN')]), 'refused', ['A']);
}
