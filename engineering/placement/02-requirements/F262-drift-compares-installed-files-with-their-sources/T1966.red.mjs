// Case engineering/T1966 tests: engineering/F262
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const file = join(repo, 'engineering/placement/drift/files.mjs');
const load = async () => {
  assert.ok(existsSync(file), 'engineering/placement/drift/files.mjs does not exist');
  return import(pathToFileURL(file).href);
};
export const id = 'engineering/T1966';
export const tests = ['engineering/F262'];
export const title = 'repeated source changes while the installation stays outdated do not reset its age; a source equal to the installed file ends the run';
export async function run() {
  const { fileItems } = await load();
  const run1 = (installed, tipSource, versions) => {
    const files = { 'pin:src/x.yml': installed, 'tip:src/x.yml': tipSource, 'tip:out/x.yml': installed };
    return fileItems({ sources: 'src', installed: 'out', now: '2026-11-30T00:00:00Z', limit: { days: 7 },
      list: () => ['x.yml'], readAt: (ref, path) => files[`${ref}:${path}`] ?? null,
      lastChange: () => 'pin', history: () => versions });
  };
  const v = (at, text) => ({ at: `2026-11-${at}T00:00:00Z`, text });
  // three source edits, none equal to the installed X1: the divergence began at the first one
  const repeated = run1('X1', 'X4', [v('20', 'X2'), v('25', 'X3'), v('28', 'X4')]);
  assert.deepEqual(repeated.ages['out/x.yml'], { since: '2026-11-20T00:00:00Z', days: 10, overdue: true }, 'later edits do not reset an overdue installation');
  // the source went back to the installed text, then differed again: a new run began at the last edit
  const reverted = run1('X1', 'X5', [v('20', 'X2'), v('25', 'X1'), v('28', 'X5')]);
  assert.deepEqual(reverted.ages['out/x.yml'], { since: '2026-11-28T00:00:00Z', days: 2, overdue: false }, 'a version equal to the installed file ends the run');
  // the source is back equal to the installed file: nothing waits
  const equal = run1('X1', 'X1', [v('20', 'X2'), v('25', 'X1')]);
  assert.equal(equal.ages['out/x.yml'], undefined, 'equal to the installed file: no age');
}
