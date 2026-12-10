/*---
id: TC49
guid: ce028966-5383-4d38-b011-a9f67ba9c57c
verifies: [cb26a2f6-fcbb-4f98-afc1-c97faed37f03]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult, conformance, skillDir } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { needValidator } from '../../../11-requirements/test-cases/fixtures/validator.ts';

test('GAP1: several valid locations pass in one answer', (context) => {
  if (!needValidator(context)) return;
  const r = run(['verify', 'skill', skillDir('valid'), skillDir('valid')]);
  const result = lastResult(r.stdout);
  assert.equal(result?.outcome, 'PASS', JSON.stringify(result));
  assert.equal(r.status, 0);
});

test('GAP1: a failing location fails the answer and is named', (context) => {
  if (!needValidator(context)) return;
  const bad = skillDir('invalid');
  const r = run(['verify', 'skill', skillDir('valid'), bad]);
  const result = lastResult(r.stdout);
  assert.equal(result?.outcome, 'FAIL', JSON.stringify(result));
  assert.equal(r.status, 1);
  assert.ok((result?.diagnostics ?? []).some((d) => d.message.includes(bad)), 'a diagnostic names the failing location');
});

test('GAP1: a location that cannot be judged is an ERROR, never a PASS', (context) => {
  if (!needValidator(context)) return;
  const r = run(['verify', 'skill', skillDir('valid'), skillDir('missing')]);
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'ERROR', JSON.stringify(result));
  assert.notEqual(result?.outcome, 'PASS');
  assert.equal(r.status, 3);
  assert.ok((result?.diagnostics ?? []).some((d) => d.code === 'NO_DIRECTORY'), 'the missing location is what failed, not the usage');
});

test('GAP1: no location is a usage ERROR, never a silent PASS', (context) => {
  const r = run(['verify', 'skill']);
  assert.equal(lastResult(r.stdout)?.execution, 'ERROR');
  assert.equal(r.status, 3);
  const c = conformance(r);
  if (!c) return context.todo('UNKNOWN: kaal-shares verify result is not available');
  assert.equal(c.result?.outcome, 'PASS');
});
