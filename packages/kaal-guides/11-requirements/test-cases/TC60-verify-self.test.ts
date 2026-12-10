/*---
id: TC60
guid: b4a8e2d1-6c3f-4f57-9a0e-7d15c8b2e946
verifies: [14c11125-81f3-4518-a96d-de40b3dcb8cb]
---*/
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { builtSkill } from './fixtures/built.ts';
import { conformance, lastResult, run } from './fixtures/command.ts';

test('REQ14: the built Skill ships its self-check Test Cases', () => {
  assert.ok(existsSync(join(builtSkill(), 'cases', 'self.test.js')));
});

test('REQ14: verify self is PASS, exit 0, with every expected Test Case counted and a conforming result', (context) => {
  const r = run(['verify', 'self']);
  const result = lastResult(r.stdout);
  assert.equal(result?.execution, 'COMPLETED', JSON.stringify(result));
  assert.equal(result?.outcome, 'PASS', JSON.stringify(result));
  assert.equal(r.status, 0);
  const detail = result?.detail as { expected: number; passed: number; missing: number; skipped: number };
  assert.ok(detail.expected > 0 && detail.passed >= detail.expected && detail.missing === 0 && detail.skipped === 0, JSON.stringify(detail));
  const c = conformance(r);
  if (!c) return context.todo('UNKNOWN: kaal-shares verify result is not available');
  assert.equal(c.result?.outcome, 'PASS');
});

test('REQ14: help names verify self', () => {
  assert.ok(run(['help']).stdout.includes('verify self'));
});
