/*---
id: TC437
guid: ce698e0c-2499-4b93-ad87-3498997d5292
verifies: [71ebbf4e-8dc3-436d-bf30-58cad929d602]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG6.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const changes = join(pkg, '02-changes');

test('GAP21: no Change folder holds solution requirements or their Cases', () => {
  const left: string[] = [];
  for (const c of readdirSync(changes)) {
    if (c === 'CHG6') continue;
    const dir = join(changes, c, '11-requirements');
    if (existsSync(dir)) left.push(`${c}/11-requirements`);
  }
  assert.deepEqual(left, [], 'solution requirements and Cases are not inside a Change');
});

test('GAP21: the solution tree holds every requirement with its Case beside it', () => {
  const dir = join(pkg, '11-requirements');
  assert.ok(existsSync(dir), '11-requirements exists');
  const files = readdirSync(dir);
  for (const id of ['REQ1', 'REQ7', 'REQ19', 'NFR1']) {
    assert.ok(files.includes(`${id}.md`), `${id}.md is there`);
    assert.ok(files.some((f) => f.startsWith(`${id}-`) && f.endsWith('.test.ts')), `${id} has its Case beside it`);
  }
  assert.ok(files.includes('support.ts'), 'with the shared support');
});
