// Case controls/T1836 tests: controls/F245
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const DRIFT = join(pkg, 'skills/kaal-controls/scripts/drift.mjs');
export const id = 'controls/T1836';
export const tests = ['controls/F245'];
export const title = 'drift is corrected towards the pin and the correction is judged: the steps invert each difference, a correction is planned only when the pin is still the declaration, only the correcting mode acts and it never blocks, UNKNOWN is never corrected, and a corrected state passes only when it equals the pin';
// An enduring Case over made-up declarations. The library plans and judges; it never acts: reading and writing the live state is the adopter's.
export async function run() {
  assert.ok(existsSync(DRIFT), 'skills/kaal-controls/scripts/drift.mjs is absent');
  const { judgeDrift, judgeCorrected } = await import(pathToFileURL(DRIFT).href);
  const pinned = { name: 'x', enforcement: 'active', rules: [{ type: 'a' }, { type: 'b' }], keep: 1 };
  const live = { name: 'x', enforcement: 'disabled', rules: [{ type: 'a' }], keep: 1, extra: true };
  const judge = (o) => judgeDrift({ pin: 'p', mode: 'correcting', live, pinned, main: pinned, ...o });
  // 1. The steps put the live state back to the pinned declaration: a change is set to the pinned value, a key live has beyond the pin is removed, one live lacks is set.
  const r = judge({});
  assert.equal(r.verdict, 'REPORT'); assert.equal(r.state, 'drift'); assert.equal(r.blocked, false, 'a correcting control acts and does not block'); assert.equal(r.correct, true);
  assert.deepEqual(r.correction.steps, [{ op: 'set', path: '/enforcement', value: 'active' }, { op: 'remove', path: '/extra' }, { op: 'set', path: '/rules/1', value: { type: 'b' } }]);
  // 2. Applying the steps gives the pin: the library's own judgment of the result.
  const apply = (state, steps) => { const o = JSON.parse(JSON.stringify(state)); for (const s of steps) { const keys = s.path.split('/').slice(1); const last = keys.pop(); const at = keys.reduce((x, k) => x[k], o); if (s.op === 'remove') delete at[last]; else at[last] = s.value; } return o; };
  assert.deepEqual(judgeCorrected({ after: apply(live, r.correction.steps), pinned }), { verdict: 'PASS', state: 'corrected', differences: [] });
  const still = judgeCorrected({ after: live, pinned });
  assert.deepEqual([still.verdict, still.state], ['FAIL', 'still-drifting']); assert.ok(still.differences.length === 3);
  for (const after of [null, undefined, { f() {} }]) assert.deepEqual([judgeCorrected({ after, pinned }).verdict, judgeCorrected({ after, pinned }).reason], ['UNKNOWN', 'after-unreadable'], 'a state that could not be read again is never corrected');
  assert.equal(judgeCorrected({ after: pinned, pinned: null }).verdict, 'UNKNOWN');
  // 3. The plan is always shown, but only the correcting mode acts: pinned and audit carry the steps as advice and never set `correct`.
  for (const mode of ['pinned', 'audit']) { const o = judge({ mode }); assert.ok(o.correction.steps.length === 3 && !o.correct, mode); }
  // 4. A correction is refused when the pin is no longer the declaration: main has moved on, or main cannot be read. The drift is still reported.
  const moved = judge({ main: { ...pinned, name: 'y' } });
  assert.deepEqual([moved.state, moved.correction, moved.correct], ['drift', { refused: 'pin-outdated' }, false]);
  const blind = judge({ main: null });
  assert.deepEqual([blind.state, blind.correction, blind.correct], ['drift', { refused: 'main-unreadable' }, false]);
  // 5. Nothing is corrected when there is no drift, and never from UNKNOWN: an unreadable live state or pin, or no pin, plans nothing.
  assert.equal(judge({ live: pinned }).correction, null); assert.equal(judge({ live: pinned }).correct, undefined);
  for (const over of [{ live: null }, { pinned: null }, { pin: '' }]) { const u = judge(over); assert.deepEqual([u.verdict, u.correction, u.correct], ['UNKNOWN', null, undefined], JSON.stringify(Object.keys(over))); assert.equal(u.blocked, false, 'correcting never blocks'); }
}
