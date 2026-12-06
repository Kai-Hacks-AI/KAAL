/*---
id: TC1005
guid: ece78a85-9650-439a-811a-706789c83f60
verifies: [80626582-5275-4d6e-aed9-2b2c185332ed]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixtures and dies with CHG4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, check, shipped, exitCodeOf } from './support.ts';

test('GAP5 is closed', async () => {
  const cases: Array<[string, ReturnType<typeof world>]> = [
    ['admission: incomplete run', world({ stage: 'admission', complete: false })],
    ['admission: Case missing', world({ stage: 'admission', defectCase: null })],
    ['admission: Case UNKNOWN', world({ stage: 'admission', defectCase: 'UNKNOWN' })],
    ['admission: foreign report', world({ stage: 'admission', schema: 'x/y@1' })],
    ['admission: invalid case list', world({ stage: 'admission', headList: 'unreadable' })],
    ['exit: incomplete run', world({ stage: 'exit', complete: false })],
    ['exit: Case missing', world({ stage: 'exit', defectCase: null })],
    ['exit: Case UNKNOWN', world({ stage: 'exit', defectCase: 'UNKNOWN' })],
    ['admission: no Case named (empty list)', world({ stage: 'admission', headList: 'empty' })],
    ['exit: no Case named (empty list)', world({ stage: 'exit', headList: 'empty' })],
    ['exit: invalid case list', world({ stage: 'exit', headList: 'unreadable' })],
    ['a stage the check does not know', world({ stage: 'later' })],
  ];
  for (const [name, w] of cases) {
    const r = check(w);
    assert.equal(r.result.outcome, 'UNKNOWN', name);
    assert.notEqual(r.status, 0, `${name} is never exit 0`);
    assert.equal(r.status, await exitCodeOf(r.result), name);
  }
});
