// Case controls/T1834 tests: controls/F245
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const DRIFT = join(pkg, 'skills/kaal-controls/scripts/drift.mjs');
export const id = 'controls/T1834';
export const tests = ['controls/F245'];
export const title = 'the drift strategy judges one item: live state equal to the declaration at its pin is pinned and passes, a mismatch is drift (FAIL and blocked when pinned, REPORT and not blocked when audit), a pin older than main is outdated and never blocks, and anything unreadable or unpinned is UNKNOWN, blocked when pinned';
// An enduring Case over made-up declarations: it holds for any instance (a ruleset, an installed workflow, a permission, a variable), never over a real one.
export async function run() {
  assert.ok(existsSync(DRIFT), 'skills/kaal-controls/scripts/drift.mjs is absent');
  const { judgeDrift } = await import(pathToFileURL(DRIFT).href);
  const a = { name: 'x', rules: [{ type: 'a' }], enforcement: 'active' };
  const b = { name: 'x', rules: [{ type: 'a' }, { type: 'b' }], enforcement: 'active' };
  const judge = (o) => judgeDrift({ pin: 'abc123', mode: 'pinned', live: a, pinned: a, main: a, ...o });
  // 1. Pinned: the live state equals the declaration at its pin, and the pin is current.
  assert.deepEqual(judge({}), { verdict: 'PASS', state: 'pinned', differences: [], outdatedBy: [], correction: null, mode: 'pinned', blocked: false });
  assert.equal(judge({ live: { enforcement: 'active', rules: [{ type: 'a' }], name: 'x' } }).verdict, 'PASS', 'the order of keys is not a difference');
  // 2. Drift: live differs from the declaration at its pin. It blocks when pinned and is reported when audit; the differences are listed by path.
  const d = judge({ live: b });
  assert.equal(d.verdict, 'FAIL'); assert.equal(d.state, 'drift'); assert.equal(d.blocked, true);
  assert.deepEqual(d.differences, [{ path: '/rules/1', op: 'add', now: { type: 'b' } }]);
  const dEnforce = judge({ live: { ...a, enforcement: 'disabled' } });
  assert.deepEqual(dEnforce.differences, [{ path: '/enforcement', op: 'change', was: 'active', now: 'disabled' }]);
  assert.deepEqual(judge({ live: { name: 'x', enforcement: 'active' } }).differences, [{ path: '/rules', op: 'remove', was: [{ type: 'a' }] }].map((x) => x), 'a key the live state lacks is a remove');
  const au = judge({ live: b, mode: 'audit' });
  assert.deepEqual([au.verdict, au.state, au.blocked], ['REPORT', 'drift', false], 'audit reports drift and never blocks');
  // 3. Outdated: live equals the declaration at its pin, and main's declaration has moved on. Reported in every mode, never blocks.
  for (const mode of ['pinned', 'audit']) {
    const o = judge({ main: b, mode });
    assert.deepEqual([o.verdict, o.state, o.blocked], ['REPORT', 'outdated', false], `outdated does not block when ${mode}`);
    assert.deepEqual(o.outdatedBy, [{ path: '/rules/1', op: 'add', now: { type: 'b' } }], 'what main changed is listed');
  }
  // 4. Drift wins over outdated: a live state that differs from its pin is drift whatever main says.
  assert.equal(judge({ live: b, main: b }).state, 'drift');
  // 5. UNKNOWN is never a pass and carries its cause: an unreadable live state, an unreadable pinned declaration, an unreadable main, no pin, an unknown mode. Blocked when pinned, reported when audit.
  const cases = [[{ live: null }, 'live-unreadable'], [{ live: undefined }, 'live-unreadable'], [{ pinned: null }, 'pin-unreadable'], [{ main: null }, 'main-unreadable'], [{ pin: '' }, 'no-pin'], [{ pin: undefined }, 'no-pin'], [{ live: { f() {} } }, 'live-unreadable']];
  for (const [over, reason] of cases) {
    const u = judge(over); assert.deepEqual([u.verdict, u.reason, u.blocked], ['UNKNOWN', reason, true], `pinned: ${reason}`);
    const ua = judge({ ...over, mode: 'audit' }); assert.deepEqual([ua.verdict, ua.reason, ua.blocked], ['UNKNOWN', reason, false], `audit: ${reason}`);
  }
  assert.equal(judge({ mode: 'ratchet' }).verdict, 'UNKNOWN'); assert.equal(judge({ mode: 'ratchet' }).reason, 'unknown-mode'); assert.equal(judge({ mode: 'ratchet' }).blocked, false);
  assert.equal(judgeDrift().verdict, 'UNKNOWN', 'no input is unknown');
  // 6. An unreadable main is not asked when drift is already known.
  assert.equal(judge({ live: b, main: null }).state, 'drift');
}
