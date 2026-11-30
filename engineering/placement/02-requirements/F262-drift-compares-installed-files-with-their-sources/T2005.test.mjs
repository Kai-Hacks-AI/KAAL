// Case engineering/T2005 tests: engineering/F262
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const FILES = join(repo, 'engineering/placement/drift/files.mjs');
const JUDGE = join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/drift.mjs');
export const id = 'engineering/T2005';
export const tests = ['engineering/F262'];
export const title = 'an outdated installation whose history is empty, or holds no differing version, is UNKNOWN through the actual judge; a valid history still gives the age';
export async function run() {
  assert.ok(existsSync(FILES) && existsSync(JUDGE), 'files.mjs or Controls\' drift judge is absent');
  const { fileItems, judgeInput } = await import(pathToFileURL(FILES).href);
  const { judgeDriftSet } = await import(pathToFileURL(JUDGE).href);
  // installed as wired (A1), the source has moved on (A2): outdated
  const files = { 'pin:src/a.yml': 'A1', 'tip:src/a.yml': 'A2', 'tip:out/a.yml': 'A1' };
  const run1 = (history) => {
    const out = fileItems({ sources: 'src', installed: 'out', now: '2026-11-30T00:00:00Z', limit: { days: 7 },
      list: () => ['a.yml'], readAt: (ref, path) => files[`${ref}:${path}`] ?? null, lastChange: () => 'pin', history });
    return { out, verdict: judgeDriftSet({ ...judgeInput(out), mode: 'audit' }) };
  };
  const good = run1(() => [{ at: '2026-11-20T00:00:00Z', text: 'A2' }]);
  assert.equal(good.out.ages['out/a.yml']?.days, 10, 'a valid history gives the age');
  assert.notEqual(good.verdict.verdict, 'UNKNOWN', 'a valid history is not UNKNOWN');
  for (const [what, history] of [['empty', () => []], ['no version differing from the installed text', () => [{ at: '2026-11-20T00:00:00Z', text: 'A1' }]]]) {
    const r = run1(history);
    assert.ok(r.out.unknown?.includes('out/a.yml'), `a ${what} history is reported unknown`);
    assert.equal(r.verdict.verdict, 'UNKNOWN', `a ${what} history is UNKNOWN through the judge`);
  }
}
