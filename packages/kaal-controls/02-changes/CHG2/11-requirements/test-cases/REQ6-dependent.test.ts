/*---
id: TC306
guid: 28a0b106-4239-44d1-b527-06d9f94ecb6d
verifies: [0b37b317-992e-4d67-830a-408059dfaa31]
---*/
// Target Case, RED until the DO retires the dependent Cases.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { change, repo, readJson, dependentCases } from './support.ts';

test('REQ6: dependent', () => {
  const r = readJson(join(change, 'dependent-cases.json'));
  assert.ok(r && typeof r.reason === 'string' && r.reason.length > 0, 'dependent-cases.json states why');
  const cases = dependentCases();
  assert.ok(cases.length > 0, 'the register names the dependent Cases');
  assert.ok(cases.every((p) => /\.test\.mjs$/.test(p)), 'the register names Case files only');
  const s = readJson(join(change, 'snapshot.json'));
  assert.ok(s?.files, 'snapshot.json exists');
  for (const path of cases) {
    assert.ok(path in s.files, `${path} is in the snapshot inventory, so it is recoverable`);
    assert.ok(!existsSync(join(repo, path)), `${path} is retired`);
  }
});
