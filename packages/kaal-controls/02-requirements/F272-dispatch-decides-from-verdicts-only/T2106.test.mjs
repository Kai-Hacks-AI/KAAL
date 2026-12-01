// Case controls/T2106 tests: controls/F272
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2106';
export const tests = ['controls/F272'];
export const title = 'the same inputs give the same decision in any order, the inputs are not changed, and a handover already dispatched is not dispatched again';
export async function run() {
  assert.ok(existsSync(join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs')), 'dispatch.mjs is absent');
  const { decideDispatch } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs')).href);
  const handover = { from: { id: 'p1', revision: 'a1' }, to: { id: 'w1', revision: 'r2' } };
  const j = (control, verdict) => ({ control, handover, verdict });
  const judgements = [j('A', 'PASS'), j('B', 'FAIL'), j('C', 'FAIL'), j('D', 'UNKNOWN')];
  const input = { handover, required: ['A', 'B', 'C', 'D'], judgements, dispatched: [] };
  const snapshot = JSON.stringify(input);
  const a = decideDispatch(input);
  assert.equal(JSON.stringify(input), snapshot, 'the inputs were changed');
  const b = decideDispatch({ ...input, required: [...input.required].reverse(), judgements: [...judgements].reverse() });
  assert.deepEqual(b, a, 'the order of the inputs changed the decision');
  assert.deepEqual(decideDispatch(input), a, 'the same inputs gave another decision');
  const pass = { handover, required: ['A', 'B'], judgements: [j('A', 'PASS'), j('B', 'PASS')], dispatched: [] };
  assert.equal(decideDispatch(pass).act, 'dispatch');
  const again = decideDispatch({ ...pass, dispatched: [handover] });
  assert.equal(again.act, 'no-act'); assert.equal(again.cause, 'already-dispatched');
  const others = [
    { from: { id: 'p1', revision: 'a0' }, to: handover.to },
    { from: handover.from, to: { id: 'w1', revision: 'r1' } },
    { from: { id: 'p9', revision: 'a1' }, to: handover.to },
    { from: handover.from, to: { id: 'w9', revision: 'r2' } },
  ];
  assert.equal(decideDispatch({ ...pass, dispatched: others }).act, 'dispatch', 'a dispatch of another handover blocked this one');
}
