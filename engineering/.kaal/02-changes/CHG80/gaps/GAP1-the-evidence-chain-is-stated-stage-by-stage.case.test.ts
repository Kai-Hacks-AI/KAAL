/*---
id: TC793
guid: 66f293c7-6f22-43b9-8b4d-c920489c8ef1
verifies: [2ccdf6fa-2071-4d92-8036-d5fa1d54e842]
---*/
// Change Test Case of CHG80: it dies with the Change. It reads the report the DO commits.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const path = new URL('../../../../14-operations/provenance-demonstration.md', import.meta.url);
const text = existsSync(path) ? readFileSync(path, 'utf8') : '';
const rows = text.split('\n').filter((l) => /^\|/.test(l) && !/^\|[ -|]+\|$/.test(l)).slice(1).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

test('GAP1: the report exists', () => {
  assert.ok(existsSync(path), 'engineering/14-operations/provenance-demonstration.md is absent');
});
test('GAP1: each stage has a row naming the evidence, who establishes it, when it exists and what happens when it is missing or contradicted', () => {
  const head = text.split('\n').find((l) => /^\|/.test(l)) ?? '';
  for (const col of ['Stage', 'Evidence', 'Who establishes it', 'Exists', 'When it is missing or contradicted']) assert.ok(head.includes(col), `the table has no ${col} column`);
  for (const stage of ['Dispatch', 'Release tag', 'Tag protection', 'Pack', 'Stage', 'Confirm']) assert.ok(rows.some((r) => r[0]?.startsWith(stage)), `no row for ${stage}`);
  assert.ok(rows.every((r) => r.length >= 5 && r.every((c) => c.length > 0)), 'a cell is empty');
});
test('GAP1: only P exists after publication', () => {
  const col = (r: string[]) => r[3] ?? '';
  const after = rows.filter((r) => /only after publication/i.test(col(r)));
  assert.ok(after.length > 0, 'no row says its evidence exists only after publication');
  assert.ok(after.every((r) => /\bP\b|attestation|provenance/i.test(r[1] ?? '')), 'a row other than P is marked as existing only after publication');
  assert.ok(rows.filter((r) => /before publication/i.test(col(r))).length >= 5, 'the stages before publication are not marked');
});
