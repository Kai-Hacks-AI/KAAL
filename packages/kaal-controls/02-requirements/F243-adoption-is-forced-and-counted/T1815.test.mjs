// Case controls/T1815 tests: controls/F243
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const CENSUS = join(pkg, 'skills/kaal-controls/scripts/census.mjs');
export const id = 'controls/T1815';
export const tests = ['controls/F243'];
export const title = 'the census counts every item of every scan against the declared list: unreadable or skipped is UNKNOWN with its cause and never clean, an undeclared item is missing, a declared name found nowhere is stale, look-alikes are only pointed at for review, and the output is deterministic';
// An enduring Case over made-up names: it holds for a ratchet's baseline and for declared controls alike.
export async function run() {
  assert.ok(existsSync(CENSUS), 'skills/kaal-controls/scripts/census.mjs is absent');
  const { judgeCensus } = await import(pathToFileURL(CENSUS).href);
  const whole = (source, items, skipped = []) => ({ source, items, skipped });
  // 1. Counted and equal: PASS, and nothing to list.
  const ok = judgeCensus({ declared: ['a', 'b'], scans: [whole('base', ['a', 'b'])] });
  assert.equal(ok.verdict, 'PASS'); assert.deepEqual([ok.missing, ok.stale, ok.unknown, ok.review], [[], [], [], []]);
  // 2. An item found and not declared is missing, with the places that hold it; the union covers an open collector.
  const miss = judgeCensus({ declared: ['a'], scans: [whole('base', ['a']), whole('collector:x', ['a', 'c']), whole('collector:y', ['c'])] });
  assert.equal(miss.verdict, 'FAIL');
  assert.deepEqual(miss.missing, [{ item: 'c', sources: ['collector:x', 'collector:y'] }], 'an item only an open collector holds is counted, with every place');
  // 3. A declared name found nowhere is stale.
  const stale = judgeCensus({ declared: ['a', 'z'], scans: [whole('base', ['a'])] });
  assert.equal(stale.verdict, 'FAIL'); assert.deepEqual(stale.stale, ['z']);
  // 4. UNKNOWN is never clean: an unreadable scan, a skipped path, a malformed input. Each carries its cause, and it wins over FAIL.
  const unreadable = judgeCensus({ declared: ['a'], scans: [whole('base', ['a']), whole('collector:x', null)] });
  assert.equal(unreadable.verdict, 'UNKNOWN'); assert.deepEqual(unreadable.unknown, [{ source: 'collector:x', cause: 'unreadable' }]);
  const skipped = judgeCensus({ declared: ['a'], scans: [whole('base', ['a'], ['vendor/x', 'gen/y'])] });
  assert.equal(skipped.verdict, 'UNKNOWN'); assert.deepEqual(skipped.unknown, [{ source: 'base', cause: 'skipped', paths: ['gen/y', 'vendor/x'] }], 'skipped paths are listed, sorted');
  assert.equal(judgeCensus({ declared: ['a'], scans: [whole('base', ['a', 'c']), whole('collector:x', null)] }).verdict, 'UNKNOWN', 'unknown wins over a finding that is already missing');
  for (const bad of [{ declared: 'a', scans: [] }, { declared: ['a', 'a'], scans: [whole('base', ['a'])] }, { declared: ['a'], scans: [] }, { declared: ['a'], scans: [{ source: 'base', items: 'a', skipped: [] }] }, { declared: ['a'], scans: [{ items: ['a'], skipped: [] }] }, undefined]) {
    assert.equal(judgeCensus(bad).verdict, 'UNKNOWN', `malformed input is unknown: ${JSON.stringify(bad)}`);
  }
  // 5. The same place twice is counted once.
  const twice = judgeCensus({ declared: [], scans: [whole('base', ['c']), whole('base', ['c'])] });
  assert.deepEqual(twice.missing, [{ item: 'c', sources: ['base'] }]);
  // 5b. Two scans of the same place that differ are united, in either order: nothing either one found is dropped.
  const unite = [{ item: 'c', sources: ['base'] }, { item: 'd', sources: ['base'] }];
  assert.deepEqual(judgeCensus({ declared: [], scans: [whole('base', ['c']), whole('base', ['d'])] }).missing, unite, 'a later scan of the same place does not replace the earlier one');
  assert.deepEqual(judgeCensus({ declared: [], scans: [whole('base', ['d']), whole('base', ['c'])] }).missing, unite, 'and the order does not matter');
  // 6. Look-alikes are pointed at, never judged: same name once case, separators and a rule suffix are ignored; a declared and an undeclared one.
  const alike = judgeCensus({ declared: ['wf.yml:generic-name'], scans: [whole('base', ['wf.yml:generic-name', 'WF.yml:Generic_Name'])] });
  assert.equal(alike.verdict, 'FAIL', 'the look-alike is still undeclared, so the verdict stays FAIL');
  assert.deepEqual(alike.review, [{ names: ['WF.yml:Generic_Name', 'wf.yml:generic-name'], sources: ['base'] }], 'pointed at for review, names sorted');
  const alikeOk = judgeCensus({ declared: ['a-b', 'A_B'], scans: [whole('base', ['a-b', 'A_B'])] });
  assert.equal(alikeOk.verdict, 'PASS', 'a pointer never turns PASS into FAIL'); assert.equal(alikeOk.review.length, 1);
  // 7. Deterministic: the order of scans and of items does not change the answer.
  const s1 = [whole('base', ['b', 'a']), whole('collector:x', ['d', 'c'])], s2 = [...s1].reverse().map((s) => ({ ...s, items: [...s.items].reverse() }));
  assert.deepEqual(judgeCensus({ declared: ['a'], scans: s1 }), judgeCensus({ declared: ['a'], scans: s2 }));
}
