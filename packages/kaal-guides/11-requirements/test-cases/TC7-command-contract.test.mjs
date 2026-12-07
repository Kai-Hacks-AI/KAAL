/*---
id: TC7
guid: 24f485bc-13e0-4c6d-81c3-15f39328ab64
verifies: [2fcb22bd-fdcc-4a6c-871e-438fc318a4d5]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, skillDir, lastResult } from '../../02-changes/CHG3/support.mjs';

const EXIT = { PASS: 0, FAIL: 1, UNKNOWN: 2, ERROR: 3 };

test('REQ3: verify ends with a conforming result line', () => {
  for (const [kind, outcome] of [['valid', 'PASS'], ['invalid', 'FAIL']]) {
    const r = run(['verify', skillDir(kind)]);
    const result = lastResult(r.stdout);
    assert.equal(result?.schema, 'kaal-shares/result@1', kind + ': last stdout line is a result');
    assert.equal(result.outcome, outcome);
    assert.equal(r.status, EXIT[outcome]);
  }
});

test('REQ3: misuse and an unavailable validator are errors', () => {
  for (const r of [run(['verify']), run(['nonsense']), run(['verify', skillDir('missing')]), run(['verify', skillDir('valid')], { PATH: '/nonexistent' })]) {
    assert.equal(r.status, 3);
    assert.equal(lastResult(r.stdout)?.outcome, 'ERROR');
  }
});

test('REQ3: help on stdout, exit 0', () => {
  for (const a of ['help', '--help', '-h']) {
    const r = run([a]);
    assert.equal(r.status, 0);
    assert.match(r.stdout, /kaal-guides verify/);
  }
});
