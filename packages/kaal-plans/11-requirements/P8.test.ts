/*---
id: P8
guid: c1739807-5bf7-4924-9716-e305f0d38dfa
verifies: [f332671d-ebdf-4070-b346-2dd0f12da23c]
---*/
// the readiness verdict of a plan with no gaps and no blocks is UNKNOWN, never ready
// RED at PLAN: the readiness script does not exist yet (C1); it also does not run or read any other Case (G7).
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { own, reported } from './conformance.ts';

const script = join(own, '13-source', 'skills', 'kaal-plans', 'scripts', 'kaal-plans.ts');
const empty = join(import.meta.dirname, 'fixtures', 'empty');

test('P8: a plan with nothing to judge has the verdict UNKNOWN', () => {
  assert.ok(existsSync(script), 'the readiness script exists: 13-source/skills/kaal-plans/scripts/kaal-plans.ts');
  const run = spawnSync(process.execPath, [script, 'ready', join(empty, '02-changes', 'C1'), '--results', join(empty, 'results.json')], { encoding: 'utf8' });
  assert.equal(run.status, 2, 'never ready: UNKNOWN exits 2');
  assert.equal(reported(run.stdout).verdict, 'UNKNOWN');
});
