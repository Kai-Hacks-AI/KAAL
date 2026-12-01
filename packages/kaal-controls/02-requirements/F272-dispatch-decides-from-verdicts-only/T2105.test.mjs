// Case controls/T2105 tests: controls/F272
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2105';
export const tests = ['controls/F272'];
export const title = 'dispatch is decided only when every required Control has a PASS for this handover, both revisions; FAIL, UNKNOWN, missing, stale, contradictory and nothing required never authorize';
const H = { from: { id: 'p1', revision: 'a1' }, to: { id: 'w1', revision: 'r2' } };
const ho = (f = 'a1', t = 'r2', fid = 'p1', tid = 'w1') => ({ from: { id: fid, revision: f }, to: { id: tid, revision: t } });
const v = (control, verdict, handover = H) => ({ control, handover, verdict });
export async function run() {
  assert.ok(existsSync(join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs')), 'dispatch.mjs is absent');
  const { decideDispatch } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs')).href);
  const d = (required, judgements) => decideDispatch({ handover: H, required, judgements, dispatched: [] });
  const go = d(['A', 'B'], [v('A', 'PASS'), v('B', 'PASS')]);
  assert.equal(go.act, 'dispatch'); assert.deepEqual(go.handover, H);
  const no = (r, cause, controls) => { assert.equal(r.act, 'no-act'); assert.equal(r.cause, cause); if (controls) assert.deepEqual(r.controls, controls); };
  no(d(['A', 'B'], [v('A', 'PASS'), v('B', 'FAIL')]), 'refused', ['B']);
  no(d(['A', 'B'], [v('A', 'PASS'), v('B', 'UNKNOWN')]), 'unknown', ['B']);
  no(d(['A', 'B'], [v('A', 'PASS')]), 'unknown', ['B']);
  no(d(['A'], [v('A', 'MAYBE')]), 'unknown', ['A']);
  no(d(['A'], [v('A', 'PASS'), v('A', 'FAIL')]), 'unknown', ['A']);
  no(d(['A'], [v('A', 'PASS', ho('a1', 'r1'))]), 'stale', ['A']);
  no(d(['A'], [v('A', 'PASS', ho('a0', 'r2'))]), 'stale', ['A']);
  no(d(['A'], [v('A', 'PASS', ho('a1', 'r2', 'other'))]), 'unknown', ['A']);
  no(d(['A'], [v('A', 'PASS', ho('a1', 'r2', 'p1', 'other'))]), 'unknown', ['A']);
  for (const bad of [undefined, {}, { to: H.to }, { from: H.from }, { from: { id: '', revision: 'a1' }, to: H.to }]) no(decideDispatch({ handover: bad, required: ['A'], judgements: [v('A', 'PASS')], dispatched: [] }), 'unknown');
  no(d(['A'], [v('Z', 'PASS')]), 'unknown', ['A']);
  no(d([], [v('A', 'PASS')]), 'nothing-required');
  no(d(['A', 'B'], [v('A', 'FAIL'), v('B', 'UNKNOWN')]), 'refused', ['A']);
}
