/*---
id: TC510
guid: e6cdb0d2-bb3a-4a4e-907e-471e01a772ab
verifies: [c8fa8c11-e006-41c5-ac51-b2b36b27d7c4]
---*/
// Target Case, RED until the DO delivers the debt engine. Public interface only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { run, tmp } from './support.ts';

test('REQ10: one move', () => {
  const dir = tmp();
  const [a, b, c] = [randomUUID(), randomUUID(), randomUUID()];
  const rule = (name: string, planned: string[], known: Array<{ case: string; defect?: string }> = []) => {
    const f = join(dir, name);
    writeFileSync(f, JSON.stringify({ schema: 'kaal-controls/debt@1', phase: 'plan', planned, known }));
    return f;
  };
  const move = (base: string, head: string) => run(['prevent', 'debt', base, head]);
  const base = rule('base.json', [a, b]);
  assert.equal(move(base, rule('add.json', [a, b, c])).result.outcome, 'PASS', 'only adding passes');
  assert.equal(move(base, rule('remove.json', [a])).result.outcome, 'PASS', 'only removing passes');
  assert.equal(move(base, rule('same.json', [a, b])).result.outcome, 'PASS', 'no move passes');
  const mixed = move(base, rule('mixed.json', [a, c]));
  assert.equal(mixed.result.outcome, 'FAIL', 'adding and removing in one step fails');
  assert.deepEqual(mixed.result.detail?.findings?.map((f: any) => f.kind), ['mixed-move']);
  assert.ok(mixed.result.detail?.added?.length === 1 && mixed.result.detail?.removed?.length === 1, 'the evidence carries what was added and removed');
  const swap = move(base, rule('swap.json', [a], [{ case: b, defect: 'BUG2' }]));
  assert.equal(swap.result.outcome, 'FAIL', 'a Case moved from one kind to another is a remove and an add');
  assert.equal(move(base, rule('bad.json', [a], [{ case: c }])).result.outcome, 'UNKNOWN', 'a malformed declaration is UNKNOWN');
});
