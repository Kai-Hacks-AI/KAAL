/*---
id: TC1
guid: a389acbd-6a8a-49c0-9f1c-d72c31f3fdb0
verifies: [c761d601-59ed-4e98-84db-cc3f534e8aec]
---*/
// RED at PLAN: the check does not exist yet (GAP1).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, codes, conforming, pkg, prefix, record } from './support.ts';

test('TC1: a conforming 20-learnings reports no fact against it', () => {
  const r = check(pkg(conforming()));
  assert.equal(r.records, 4);
  assert.deepEqual(codes(r), []);
});

test('TC1: an unknown kind, a record without guid and a foreign id prefix are each reported with their file', () => {
  const bad = { ...conforming(), '20-learnings/ideas/I1.md': record('I1'), '20-learnings/retros/RT2.md': record('RT2', null), '20-learnings/retros/RT3.md': record(`${prefix.reviews}3`) };
  const r = check(pkg(bad));
  assert.deepEqual(codes(r, 'ideas/I1.md'), ['unknown-kind']);
  assert.deepEqual(codes(r, 'retros/RT2.md'), ['missing-guid']);
  assert.deepEqual(codes(r, 'retros/RT3.md'), ['foreign-prefix']);
});
