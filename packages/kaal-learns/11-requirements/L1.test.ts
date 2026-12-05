/*---
id: L1
guid: a389acbd-6a8a-49c0-9f1c-d72c31f3fdb0
verifies: [c761d601-59ed-4e98-84db-cc3f534e8aec]
---*/
// RED at PLAN: the check does not exist yet (GAP1).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, conforming, pkg, prefix, record, run } from './support.ts';

test('L1: a conforming 20-learnings is GREEN', () => {
  assert.equal(check(pkg(conforming())).verdict, 'GREEN');
});

test('L1: an unknown kind, a record without guid and a foreign id prefix are each RED with the file', () => {
  const bad = { ...conforming(), '20-learnings/ideas/I1.md': record('I1'), '20-learnings/retros/RT2.md': record('RT2', null), '20-learnings/retros/RT3.md': record(`${prefix.reviews}3`) };
  const r = check(pkg(bad));
  assert.equal(r.verdict, 'RED');
  for (const f of ['ideas/I1.md', 'retros/RT2.md', 'retros/RT3.md']) assert.ok(r.findings.some((x) => x.file.endsWith(f)), `${f} is reported`);
});
