// Case controls/T1960 tests: controls/F258
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const refs = join(pkg, 'skills/kaal-controls/references');
export const id = 'controls/T1960';
export const tests = ['controls/F258'];
export const title = 'red-list.md says Controls imports and reads nothing and the composition hands plain ids to judgeRedRatchet, the ids of its example are a baseline that judgeRedRatchet accepts, and red-cases.md leads to it';
export async function run() {
  assert.ok(existsSync(join(refs, 'red-list.md')), 'references/red-list.md is absent');
  const doc = readFileSync(join(refs, 'red-list.md'), 'utf8');
  assert.match(doc, /controls imports nothing/i, 'it does not say that Controls imports nothing');
  assert.match(doc, /reads no list/i, 'it does not say that Controls reads no list');
  assert.match(doc, /plain ids/i, 'it does not say that the ids are handed over as plain ids');
  assert.match(doc, /judge never reads (the )?`?reference/i, 'it does not say that the judge never reads the reference');
  const ids = JSON.parse([...doc.matchAll(/```json\n([\s\S]*?)```/g)][0][1]).entries.map((e) => e.id);
  const { judgeRedRatchet } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/red-ratchet.mjs')).href);
  const red = ids.map((i) => ({ id: i, state: 'RED' }));
  const same = judgeRedRatchet({ complete: true, observed: red, baseline: ids, previous: ids });
  assert.equal(same.verdict, 'PASS', `the ids of the example are not accepted as a baseline: ${same.reason}`);
  const stale = judgeRedRatchet({ complete: true, observed: [{ id: ids[0], state: 'GREEN' }, ...red.slice(1)], baseline: ids, previous: ids });
  assert.equal(stale.verdict, 'FAIL', 'a listed id that turned green did not block');
  const cases = readFileSync(join(refs, 'red-cases.md'), 'utf8');
  assert.ok(cases.includes('red-list.md'), 'red-cases.md does not lead to red-list.md');
}
