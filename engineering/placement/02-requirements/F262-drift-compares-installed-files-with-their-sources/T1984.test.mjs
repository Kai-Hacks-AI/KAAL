// Case engineering/T1984 tests: engineering/F262
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const FILES = join(repo, 'engineering/placement/drift/files.mjs');
const JUDGE = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/drift.mjs');
export const id = 'engineering/T1984';
export const tests = ['engineering/F262'];
export const title = 'an unreadable file, or a listing that failed, makes the drift run UNKNOWN through the actual judge, never a pass';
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
  assert.equal(run1({ 'tip:out/b.yml': null }).verdict, 'UNKNOWN', 'an installed file that cannot be read is UNKNOWN');
  assert.equal(run1({ 'tip:src/b.yml': null }).verdict, 'UNKNOWN', 'a source that cannot be read is UNKNOWN');
  assert.equal(run1({}, { list: (dir) => { if (dir === 'out') throw new Error('x'); return names[dir]; } }).verdict, 'UNKNOWN', 'a failed listing is UNKNOWN');
}
