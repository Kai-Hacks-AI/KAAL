// Case controls/T1835 tests: controls/F245
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const DRIFT = join(pkg, 'skills/kaal-controls/scripts/drift.mjs');
export const id = 'controls/T1835';
export const tests = ['controls/F245'];
export const title = 'the drift strategy judges a set: the census counts what is live against what is declared (a live item with no declaration is a finding), every declared item is judged, the worst verdict is the set\'s, an unreadable scan is UNKNOWN, and only pinned blocks';
export async function run() {
  assert.ok(existsSync(DRIFT), 'skills/kaal-controls/scripts/drift.mjs is absent');
  const { judgeDriftSet } = await import(pathToFileURL(DRIFT).href);
  const a = { v: 1 }, b = { v: 2 };
  const item = (id, o = {}) => ({ id, pin: 'p', live: a, pinned: a, main: a, ...o });
  const whole = (source, items, skipped = []) => ({ source, items, skipped });
  const set = (o) => judgeDriftSet({ declared: ['one', 'two'], scans: [whole('live', ['one', 'two'])], items: [item('one'), item('two')], mode: 'pinned', ...o });
  // 1. Everything pinned and counted.
  const ok = set({});
  assert.deepEqual([ok.verdict, ok.blocked, ok.items.map((i) => [i.id, i.state])], ['PASS', false, [['one', 'pinned'], ['two', 'pinned']]]);
  // 2. The worst verdict is the set's: drift blocks when pinned, only reports when audit; outdated reports and passes.
  const drifted = set({ items: [item('one'), item('two', { live: b })] });
  assert.deepEqual([drifted.verdict, drifted.blocked], ['FAIL', true]);
  assert.deepEqual([set({ items: [item('one'), item('two', { live: b })], mode: 'audit' }).verdict, set({ items: [item('one'), item('two', { live: b })], mode: 'audit' }).blocked], ['REPORT', false]);
  const outdated = set({ items: [item('one', { main: b }), item('two')] });
  assert.deepEqual([outdated.verdict, outdated.blocked], ['REPORT', false]);
  // 3. The census: a live item no declaration names is a finding, and a declared item that is not live is one too. Pinned blocks, audit reports.
  const extra = set({ scans: [whole('live', ['one', 'two', 'old'])] });
  assert.deepEqual([extra.verdict, extra.blocked, extra.census.missing.map((m) => m.item)], ['FAIL', true, ['old']]);
  assert.deepEqual([set({ scans: [whole('live', ['one', 'two', 'old'])], mode: 'audit' }).verdict, set({ scans: [whole('live', ['one', 'two', 'old'])], mode: 'audit' }).blocked], ['REPORT', false]);
  assert.deepEqual([set({ scans: [whole('live', ['one'])] }).census.stale, set({ scans: [whole('live', ['one'])] }).verdict], [['two'], 'FAIL']);
  // 4. UNKNOWN is never clean: an unreadable or partial scan, a skipped path, a declared item with no judgment, malformed input. Blocked when pinned.
  for (const over of [{ scans: [whole('live', null)] }, { scans: [whole('live', ['one', 'two'], ['page 2'])] }, { items: [item('one')] }, { items: 'x' }, { declared: 'x' }]) {
    const u = set(over); assert.deepEqual([u.verdict, u.blocked], ['UNKNOWN', true], JSON.stringify(Object.keys(over)));
    assert.equal(set({ ...over, mode: 'audit' }).blocked, false, 'audit never blocks');
  }
  // 5. An unreadable item is UNKNOWN for the set, whatever the others say.
  assert.equal(set({ items: [item('one', { live: null }), item('two', { live: b })] }).verdict, 'UNKNOWN');
  // 6. Deterministic: the order of items and of scans changes nothing.
  assert.deepEqual(set({ items: [item('two', { live: b }), item('one')] }), set({ items: [item('one'), item('two', { live: b })] }));
}
