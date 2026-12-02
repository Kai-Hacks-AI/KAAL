// Case controls/T2126 tests: controls/F279
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const ref = readFileSync(join(pkg, 'skills/kaal-controls/references/merge-route.md'), 'utf8');
const section = (ref.split(/^## Adopting it\s*$/m)[1] ?? '').split(/^## /m)[0];
export const id = 'controls/T2126';
export const tests = ['controls/F279'];
export const title = 'the ratchet recipe is stated and works: FAIL findings become plain ids of the consumer, judged against a baseline that only shrinks, until spent';
export async function run() {
  assert.notEqual(section, '', 'merge-route.md has no section "Adopting it"');
  for (const [what, re] of [
    ['the plain ids', /plain id[^.]*of its own/i],
    ['the baseline that only shrinks', /baseline[^.]*only shrink/i],
    ['that a new id fails', /new id fails/i],
    ['the end at zero', /ratchet is spent/i],
  ]) assert.match(section, re, `Adopting it does not state ${what}`);
  const { judgeMergeRoute } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/merge-route.mjs')).href);
  const { judgeRun } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/ratchet.mjs')).href);
  const policy = { direct: ['repair'] };
  const merged = [{ ref: 'x1', kind: 'feature' }, { ref: 'x2', kind: 'docs' }, { ref: 'x3', kind: 'repair' }];
  const ids = (list) => list.flatMap((m) => judgeMergeRoute({ complete: true, kind: m.kind, route: 'direct', policy }).findings.map(() => m.ref)).sort();
  const found = ids(merged);
  assert.deepEqual(found, ['x1', 'x2'], 'direct merges of kinds that may not are not the findings');
  assert.equal(judgeRun({ findings: found, baseline: found, previous: found }).verdict, 'PASS', 'listed direct merges do not pass the ratchet');
  assert.notEqual(judgeRun({ findings: [...found, 'x4'], baseline: found, previous: found }).verdict, 'PASS', 'a new direct merge passes the ratchet');
  assert.deepEqual(judgeRun({ findings: found.slice(0, 1), baseline: found, previous: found }).stale, ['x2'], 'a removed direct merge is not a stale allowance');
}
