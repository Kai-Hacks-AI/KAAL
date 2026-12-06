/*---
id: TC406
guid: da2feba8-645b-4e19-a066-662c30f44a3c
verifies: [aa832bb7-6b63-4ae2-93ba-6a8121ece2f5]
---*/
// Change Case: it lives in the Change, verifies the gap on its own and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { change, repo, readJson, dependentCases } from './support.ts';

test('GAP6 is closed', () => {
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
