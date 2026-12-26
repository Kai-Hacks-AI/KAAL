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
const rows = text.split('\n').filter((l) => /^\|/.test(l) && !/^\|[\s:|-]+\|$/.test(l)).slice(1).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

test('GAP1: the report exists', () => {
  assert.ok(existsSync(path), 'engineering/14-operations/provenance-demonstration.md is absent');
});
const STAGES = ['Dispatch', 'Release tag', 'Tag protection', 'Pack', 'Stage', 'Confirm'];
const BEFORE = /^before publication$/i, AFTER = /^only after publication$/i;
const stageOf = (r: string[]) => STAGES.find((s) => r[0]?.startsWith(s));
const header = () => (text.split('\n').find((l) => /^\|/.test(l)) ?? '');

test('GAP1: the table has the columns and no empty cell, and exactly the six stages in order', () => {
  for (const col of ['Stage', 'Evidence', 'Who establishes it', 'Exists', 'When it is missing or contradicted']) assert.ok(header().includes(col), `the table has no ${col} column`);
  assert.ok(rows.length > 0 && rows.every((r) => r.length >= 5 && r.every((c) => c.length > 0)), 'a cell is empty or a row is short');
  const order = rows.map(stageOf);
  assert.ok(order.every((s) => s !== undefined), 'a row names no known stage');
  assert.deepEqual([...new Set(order)], STAGES, 'the stages are not exactly the six, in order');
});
test('GAP1: the Exists cell of every row is exactly "before publication" or "only after publication"', () => {
  assert.ok(rows.length > 0);
  for (const r of rows) assert.ok(BEFORE.test(r[3] ?? '') || AFTER.test(r[3] ?? ''), `the Exists cell "${r[3]}" of ${r[0]} is neither classification`);
});
test('GAP1: Dispatch, Release tag, Tag protection, Pack and Stage are exactly before publication', () => {
  for (const s of ['Dispatch', 'Release tag', 'Tag protection', 'Pack', 'Stage']) {
    const own = rows.filter((r) => stageOf(r) === s);
    assert.ok(own.length > 0, `no row for ${s}`);
    for (const r of own) assert.ok(BEFORE.test(r[3] ?? ''), `${s} has a row that is not "before publication"`);
  }
});
test('GAP1: exactly one evidence item exists only after publication, it is P, and it is in Confirm', () => {
  const after = rows.filter((r) => AFTER.test(r[3] ?? ''));
  assert.equal(after.length, 1, `${after.length} rows are marked only after publication, expected exactly one`);
  assert.equal(stageOf(after[0]), 'Confirm');
  assert.match(after[0][1], /\bP\b/);
  assert.match(after[0][1], /SLSA/i);
  assert.match(after[0][1], /publish attestation/i);
  const confirm = rows.filter((r) => stageOf(r) === 'Confirm');
  assert.ok(confirm.length > 1 && confirm.some((r) => BEFORE.test(r[3] ?? '')), 'Confirm lists its other evidence (the receipt integrity, D) as before publication');
});
test('GAP1: the report records what makes the run reproducible', () => {
  const block = text.split(/^## Reproducibility$/m)[1] ?? '';
  assert.ok(block.length > 0, 'no Reproducibility chapter');
  assert.match(block, /source revision[^\n]*\b[0-9a-f]{40}\b/i, 'no 40-hex source revision');
  assert.match(block, /fixture[^\n]*\b(sha256|sha512)[:= -]*[0-9a-f]{64}/i, 'no fixture digest');
  assert.match(block, /trust material[^\n]*\.json/i, 'no trust material path');
  assert.match(block, /trust material[^\n]*\b(sha256|sha512)[:= -]*[0-9a-f]{64}/i, 'no trust material digest');
  assert.match(block, /valid(ity)?[^\n]*\d{4}-\d{2}-\d{2}/i, 'no validity window');
  assert.match(block, /effective verification time[^\n]*\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z/i, 'no effective verification time');
});
