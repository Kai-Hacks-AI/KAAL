/*---
id: TC53
guid: 17757304-3910-44c9-956b-f28f67e975a1
verifies: [d72ce258-14f3-46cf-8d85-abf38939f3f6]
---*/
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const has = path => existsSync(new URL(path, root));

test('TC53 verifies CHG23/GAP1: the Change folders are under 03-changes', () => {
  assert.equal(has('02-changes'), false, '02-changes is gone');
  const changes = readdirSync(new URL('03-changes/', root));
  assert.ok(changes.includes('CHG23') && changes.includes('CHG22'), 'the Change folders moved with their content');
});

test('TC53 verifies CHG23/GAP1: one learnings folder, and the strategy and backlog folders exist', () => {
  assert.equal(has('20-learning'), false, '20-learning is folded into 20-learnings');
  assert.equal(has('20-learnings'), true);
  assert.equal(has('00-strategy'), true);
  assert.equal(has('01-backlog'), true);
});
