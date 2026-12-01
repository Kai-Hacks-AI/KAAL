// Case controls/T2106 tests: controls/F272
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2106';
export const tests = ['controls/F272'];
export const title = 'the same inputs give the same decision in any order, the inputs are not changed, and Work already dispatched at this revision is not dispatched again';
export async function run() {
  assert.ok(existsSync(join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs')), 'dispatch.mjs is absent');
  const { decideDispatch } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs')).href);
  const work = { id: 'w1', revision: 'r2' };
  const judgements = [['A', 'PASS'], ['B', 'FAIL'], ['C', 'FAIL'], ['D', 'UNKNOWN']].map(([control, verdict]) => ({ control, work: 'w1', revision: 'r2', verdict }));
  const input = { work, required: ['A', 'B', 'C', 'D'], judgements, dispatched: [] };
  const snapshot = JSON.stringify(input);
  const a = decideDispatch(input);
  assert.equal(JSON.stringify(input), snapshot, 'the inputs were changed');
  const b = decideDispatch({ ...input, required: [...input.required].reverse(), judgements: [...judgements].reverse() });
  assert.deepEqual(b, a, 'the order of the inputs changed the decision');
  assert.deepEqual(decideDispatch(input), a, 'the same inputs gave another decision');
  const pass = { work, required: ['A', 'B'], judgements: ['A', 'B'].map((control) => ({ control, work: 'w1', revision: 'r2', verdict: 'PASS' })), dispatched: [] };
  assert.equal(decideDispatch(pass).act, 'dispatch');
  const again = decideDispatch({ ...pass, dispatched: [{ work: 'w1', revision: 'r2' }] });
  assert.equal(again.act, 'no-act'); assert.equal(again.cause, 'already-dispatched');
  const other = decideDispatch({ ...pass, dispatched: [{ work: 'w1', revision: 'r1' }, { work: 'w9', revision: 'r2' }] });
  assert.equal(other.act, 'dispatch', 'a dispatch of another revision or another Work blocked this one');
}
