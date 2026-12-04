/*---
id: T-G5
guid: cbb0a2b4-6990-4a0d-8183-fc6fb1ac210e
verifies: [ab0874d3-fe86-448e-9b1f-97c6f93dd26b]
---*/
// Pass criterion: A recorded with-skill run of the kaal-tests Skill passes its grading for 'UNKNOWN or incomplete is never taken as a pass'.
// Written first and RED: nothing implements it yet.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { pkg } from './support.ts';

test('a recorded eval shows the guided agent reads the report correctly', () => {
  const root = join(pkg, '20-learnings', 'rehearsals');
  assert.ok(existsSync(root), 'an eval is recorded');
  const runs = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith(join('with-skill', 'grading.json')));
  assert.ok(runs.length > 0, 'a with-skill run is graded');
  for (const run of runs) {
    const grading = JSON.parse(readFileSync(join(root, run), 'utf8'));
    assert.ok(grading.assertions?.every((a: any) => a.passed), `${run} passes its assertions`);
  }
});
