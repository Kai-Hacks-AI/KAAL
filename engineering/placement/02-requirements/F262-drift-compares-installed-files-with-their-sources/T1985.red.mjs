// Case engineering/T1985 tests: engineering/F262
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const FILES = join(repo, 'engineering/placement/drift/files.mjs');
const JUDGE = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/drift.mjs');
export const id = 'engineering/T1985';
export const tests = ['engineering/F262'];
export const title = 'history that cannot be read for an outdated source stays visible as UNKNOWN, never an item without its age';
export async function run() {
  assert.ok(existsSync(FILES), 'engineering/placement/drift/files.mjs does not exist');
  assert.ok(existsSync(JUDGE), 'Controls\' drift judge is not in this tree');
  const { fileItems, judgeInput } = await import(pathToFileURL(FILES).href);
  const { judgeDriftSet } = await import(pathToFileURL(JUDGE).href);
  const base = { 'pin:src/a.yml': 'A1', 'tip:src/a.yml': 'A1', 'tip:out/a.yml': 'A1', 'pin:src/b.yml': 'B1', 'tip:src/b.yml': 'B1', 'tip:out/b.yml': 'B1' };
  const names = { src: ['a.yml', 'b.yml'], out: ['a.yml', 'b.yml'] };
  const run1 = (more, over = {}) => {
    const files = { ...base, ...more };
    const out = fileItems({ sources: 'src', installed: 'out', now: '2026-11-30T00:00:00Z', limit: { days: 7 },
      list: (dir) => names[dir], readAt: (ref, path) => files[`${ref}:${path}`] ?? null,
      lastChange: () => 'pin', history: () => [], ...over });
    return judgeDriftSet({ ...judgeInput(out), mode: 'audit' });
  };
  assert.equal(run1({}).verdict, 'PASS', 'complete evidence passes');
  const moved = { 'tip:src/b.yml': 'B2' };
  const out = fileItems({ sources: 'src', installed: 'out', now: '2026-11-30T00:00:00Z', limit: { days: 7 },
    list: (dir) => names[dir], readAt: (ref, path) => ({ ...base, ...moved })[`${ref}:${path}`] ?? null,
    lastChange: () => 'pin', history: () => { throw new Error('no history'); } });
  assert.ok(out.unknown?.includes('out/b.yml'), 'an outdated item whose history cannot be read is reported unknown');
  assert.equal(judgeDriftSet({ ...judgeInput(out), mode: 'audit' }).verdict, 'UNKNOWN', 'the drift run is UNKNOWN through the judge');
}
