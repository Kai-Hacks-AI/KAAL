// Case engineering/T1974 tests: engineering/F262
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const FILES = join(repo, 'engineering/placement/drift/files.mjs');
const JUDGE = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/drift.mjs');
export const id = 'engineering/T1974';
export const tests = ['engineering/F262'];
export const title = 'the items pass through the actual Controls drift judge: identical content is pinned whatever its path, an edited install is drift, a moved source is outdated, and a source with no install is a census finding';
export async function run() {
  assert.ok(existsSync(FILES), 'engineering/placement/drift/files.mjs does not exist');
  assert.ok(existsSync(JUDGE), 'Controls\' drift judge (skills/kaal-controls/scripts/drift.mjs) is not in this tree');
  const { fileItems, judgeInput } = await import(pathToFileURL(FILES).href);
  const { judgeDriftSet } = await import(pathToFileURL(JUDGE).href);
  const text = { 'pin:src/a.yml': 'A1', 'tip:src/a.yml': 'A1', 'tip:out/a.yml': 'A1' };
  const run1 = (more, names) => {
    const files = { ...text, ...more };
    const out = fileItems({ sources: 'src', installed: 'out', now: '2026-11-30T00:00:00Z', limit: { days: 7 },
      list: (dir) => names[dir], readAt: (ref, path) => files[`${ref}:${path}`] ?? null,
      lastChange: () => 'pin', history: () => [{ at: '2026-11-20T00:00:00Z', text: 'A2' }] });
    return judgeDriftSet({ ...judgeInput(out), mode: 'audit' });
  };
  const state = (r, id) => r.items.find((i) => i.id === id)?.state;
  // identical content at three different paths is one canonical value
  const same = run1({}, { src: ['a.yml'], out: ['a.yml'] });
  assert.equal(same.verdict, 'PASS', 'identical content passes through the judge');
  assert.equal(state(same, 'out/a.yml'), 'pinned');
  assert.equal(same.census.verdict, 'PASS', 'the census counts what is installed against what is declared');
  // an install edited after its WIRE is drift
  const drift = run1({ 'tip:out/a.yml': 'A-EDITED' }, { src: ['a.yml'], out: ['a.yml'] });
  assert.equal(state(drift, 'out/a.yml'), 'drift');
  // a source that moved on is outdated
  const old = run1({ 'tip:src/a.yml': 'A2' }, { src: ['a.yml'], out: ['a.yml'] });
  assert.equal(state(old, 'out/a.yml'), 'outdated');
  // a source with no install, and an install with no source, are census findings
  const census = run1({}, { src: ['a.yml', 'd.yml'], out: ['a.yml', 'orphan.yml'] });
  assert.deepEqual(census.census.stale, ['out/d.yml'], 'declared, not installed');
  assert.deepEqual(census.census.missing.map((m) => m.item), ['out/orphan.yml'], 'installed with no source');
}
