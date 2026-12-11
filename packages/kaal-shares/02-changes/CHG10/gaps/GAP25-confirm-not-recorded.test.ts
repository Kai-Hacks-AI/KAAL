/*---
id: TC442
guid: a27ce8c4-da0b-4009-8eca-63ba71864234
verifies: [a2cab5b7-8c8b-4a29-904a-fad0f8393737]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG10. RED until the DO.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const file = join(import.meta.dirname, '..', '..', '..', '02-releases', '0', '0', '1', 'rc.0', 'confirm.json');
const INTEGRITY = 'sha512-9hJ9RpwXIKMl5zgkXxSWfNrMtE2vsGnws5WooDBDxubfvHNArhlOj3tdQ8GGzRAG1FMv36yHEJwOjfzB/E7fxQ==';

test('GAP25: the rc.0 Confirm reports for next and latest are recorded', () => {
  assert.ok(existsSync(file), 'confirm.json exists in the release folder');
  const rec = JSON.parse(readFileSync(file, 'utf8'));
  for (const tag of ['next', 'latest']) {
    const r = rec[tag];
    assert.ok(r, tag + ' report present');
    assert.equal(r.schema, 'kaal-shares/result@1');
    assert.equal(r.execution, 'COMPLETED');
    assert.equal(r.outcome, 'PASS', tag + ' is a PASS');
    assert.ok(r.detail.report.includes('@kaihacksai/kaal-shares@0.0.1-rc.0') && r.detail.report.includes(INTEGRITY), tag + ' names the version and the pinned integrity');
    assert.ok(r.detail.report.includes('at ' + tag + ' on'), 'the report is for the ' + tag + ' dist-tag');
    assert.equal(r.detail.manualPublication, true, 'recorded as a manual publication');
  }
});
