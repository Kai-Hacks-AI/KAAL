/*---
id: TC59
guid: 14c627dc-5889-4004-892b-99fead507d53
verifies: [ff3a430c-b074-40bc-a0fc-9ad44221d4e7]
---*/
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { run, lastResult, conformance } from '../../../11-requirements/test-cases/fixtures/command.ts';
import { builtSkill } from '../../../11-requirements/test-cases/fixtures/built.ts';

test('GAP1: verify self passes on the built Skill with a conforming result', (context) => {
  const r = run(['verify', 'self']);
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'COMPLETED', JSON.stringify(result));
  assert.equal(result?.outcome, 'PASS', JSON.stringify(result));
  assert.equal(r.status, 0);
  const c = conformance(r);
  if (!c) return context.todo('UNKNOWN: kaal-shares verify result is not available');
  assert.equal(c.result?.outcome, 'PASS');
});

test('GAP1: a missing self Test Case file is UNKNOWN, never PASS', () => {
  const copy = join(mkdtempSync(join(tmpdir(), 'guides-self-')), 'kaal-guides');
  cpSync(builtSkill(), copy, { recursive: true });
  const cases = join(copy, 'cases');
  for (const f of readdirSync(cases).filter((n) => /\.test\.js$/.test(n))) rmSync(join(cases, f));
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [join(copy, 'scripts', 'kaal-guides.js'), 'verify', 'self'], { encoding: 'utf8', env });
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'COMPLETED', JSON.stringify(result));
  assert.notEqual(result?.outcome, 'PASS');
  assert.equal(r.status, 2, 'UNKNOWN exits 2');
});
