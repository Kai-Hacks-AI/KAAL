/*---
id: TC51
guid: 7d9cda64-23e0-458c-a04d-736d272a7d62
verifies: [a02e8106-a1bb-4a52-907e-dd741c30a2f8]
---*/
// Pass criterion: observe --record <file> reports a retained run record as facts in the versioned report; a missing, unreadable or foreign record is UNKNOWN; there is no verdict.
// Target Case: it lives in the enduring solution and outlives the Change. Written first and RED: no record reading exists yet. The exact fields of the run section are fixed by the DO; this Case asserts only the contract above.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..');
const bin = () => join(pkg, Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0]);
const dir = mkdtempSync(join(tmpdir(), 'kaal-tests-rec-'));
writeFileSync(join(dir, 'good.json'), JSON.stringify({ run: '261204-03', rehearsal: 'RH0', runtime: { node: '24.22.3' }, arms: { 'A-bare': { report: 'A/REPORT.json' } } }));
writeFileSync(join(dir, 'broken.json'), '{ not json');
writeFileSync(join(dir, 'foreign.json'), JSON.stringify({ hello: 'world' }));

function observe(file: string): any {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'observe', '--record', file], { encoding: 'utf8', env });
  try { return JSON.parse(r.stdout); } catch { return undefined; }
}

test('a run record is reported as facts with the schema and no verdict', () => {
  const out = observe(join(dir, 'good.json'));
  assert.ok(out, 'a report is printed');
  assert.equal(out.schema, 'kaal-tests/observer@1');
  assert.match(JSON.stringify(out), /261204-03/, 'the run is named');
  assert.equal('verdict' in out || 'met' in out, false);
});

test('a missing, unreadable or foreign record is UNKNOWN and never GREEN', () => {
  for (const f of ['absent.json', 'broken.json', 'foreign.json']) {
    const out = observe(join(dir, f));
    assert.ok(out, f + ': a report is printed');
    assert.doesNotMatch(JSON.stringify(out), /GREEN/, f);
    assert.match(JSON.stringify(out), /UNKNOWN/, f);
  }
});
