// Case controls/T2106 tests: controls/F272
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
export const id = 'controls/T2106';
export const tests = ['controls/F272'];
export const title = 'the same inputs give the same decision, the inputs are not changed, and a handover already dispatched, whatever its outcome including closed unsuccessfully, is not dispatched again, an unreadable ledger never authorizes, and another handover is dispatched';
export async function run() {
  assert.ok(existsSync(join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs')), 'dispatch.mjs is absent');
  const { decideDispatch, allPass } = await import(pathToFileURL(join(pkg, 'skills/kaal-controls/scripts/dispatch.mjs')).href);
  const handover = { from: { id: 'p1', revision: 'a1' }, to: { id: 'w1', revision: 'r2' } };
  const input = { handover, authorization: { handover, verdict: 'PASS' }, dispatched: [] };
  const snapshot = JSON.stringify(input);
  const a = decideDispatch(input);
  assert.equal(a.act, 'dispatch');
  assert.equal(JSON.stringify(input), snapshot, 'the inputs were changed');
  assert.deepEqual(decideDispatch(input), a, 'the same inputs gave another decision');
  const again = decideDispatch({ ...input, dispatched: [handover] });
  assert.equal(again.act, 'no-act'); assert.equal(again.cause, 'already-dispatched');
  for (const outcome of ['open', 'executed', 'closed-unsuccessfully']) {
    const r = decideDispatch({ ...input, dispatched: [{ ...handover, outcome }] });
    assert.equal(r.act, 'no-act', `a retry re-raised a handover that is ${outcome}`); assert.equal(r.cause, 'already-dispatched');
  }
  for (const bad of [undefined, null, 'none', {}, { length: 0 }]) {
    const r = decideDispatch({ handover, authorization: { handover, verdict: 'PASS' }, dispatched: bad });
    assert.equal(r.act, 'no-act', 'an unreadable ledger was read as empty'); assert.equal(r.cause, 'unknown');
  }
  assert.equal(decideDispatch({ handover, authorization: { handover, verdict: 'PASS' } }).cause, 'unknown', 'a missing ledger was read as empty');
  assert.equal(decideDispatch({ handover, authorization: { handover, verdict: 'PASS' }, dispatched: [] }).act, 'dispatch', 'a known-empty ledger needs no evidence of execution');
  const others = [
    { from: { id: 'p1', revision: 'a0' }, to: handover.to },
    { from: handover.from, to: { id: 'w1', revision: 'r1' } },
    { from: { id: 'p9', revision: 'a1' }, to: handover.to },
    { from: handover.from, to: { id: 'w9', revision: 'r2' } },
  ];
  assert.equal(decideDispatch({ ...input, dispatched: others }).act, 'dispatch', 'a dispatch of another handover blocked this one');
  const j = (control, verdict) => ({ control, handover, verdict });
  const judgements = [j('A', 'PASS'), j('B', 'FAIL'), j('C', 'FAIL'), j('D', 'UNKNOWN')];
  const c = { handover, required: ['A', 'B', 'C', 'D'], judgements };
  const snap = JSON.stringify(c);
  const x = allPass(c);
  assert.equal(JSON.stringify(c), snap, 'allPass changed its input');
  assert.deepEqual(allPass({ ...c, required: [...c.required].reverse(), judgements: [...judgements].reverse() }), x, 'the order of the inputs changed the composition');
}
