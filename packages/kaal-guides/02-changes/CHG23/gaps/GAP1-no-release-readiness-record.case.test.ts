/*---
id: TC84
guid: 8bd13d07-d916-4a9c-b71b-a6bb8e9b424c
verifies: [4e8f872a-e99e-4eaf-873f-95b0c392d8b4]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url).pathname;
const record = join(root, '14-operations', 'release-readiness.md');
const rows = (): string[][] =>
  readFileSync(record, 'utf8').split('\n').filter((line) => /^\|/.test(line) && !/^\|\s*-/.test(line)).map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
const CONDITIONS = /approved|installed|demonstrated|needs (the Owner's )?go/i;

test('GAP1: the readiness record exists', () => {
  assert.ok(existsSync(record), '14-operations/release-readiness.md exists');
});

test('GAP1: every row names an item, a state and a release condition', () => {
  assert.ok(existsSync(record), 'the record exists');
  const body = rows().slice(1);
  assert.ok(body.length >= 6, 'the rc.0 items are rows');
  for (const row of body) {
    assert.ok(row[0] && row[1], 'item and state: ' + row.join(' | '));
    assert.match(row.slice(1).join(' '), CONDITIONS, 'release condition: ' + row.join(' | '));
  }
});

test('GAP1: the private row agrees with package.json', () => {
  assert.ok(existsSync(record), 'the record exists');
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const row = rows().find((r) => /private/i.test(r[0]));
  assert.ok(row, 'a private row exists');
  assert.equal(/\bset\b/i.test(row[1]) && !/not set/i.test(row[1]), manifest.private === true);
});
