/*---
id: TC762
guid: d69390a9-8b53-478d-9113-3ddcedcc35b2
verifies: [3e28e758-b576-45b4-b1e0-75d72073e84d]
---*/
// Defect Case of D1 (engineering/CHG70). It states the correct behaviour: the workflows of the capabilities follow every item of the workflow standard. It runs the judge on the real repository root and requires PASS for the scope `capability` of judge-scope.ts.
// It is RED while D1 is open, which is expected: the row `observe engineering standard` reads it as a known defect. When it turns GREEN the record D1 must be removed in the same delivery; until then the row says so. Nothing here excuses a finding of Engineering's own workflows: those are in TC725.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { describe, verdictOf } from '../../13-source/github/workflows/judge-scope.ts';

const repo = new URL('../../../', import.meta.url).pathname.replace(/\/$/, '');

test('the workflows of the capabilities follow every item of the workflow standard', () => {
  const r = spawnSync('bash', [join(repo, 'engineering/13-source/github/scripts/judge-workflows.sh'), repo], { encoding: 'utf8' });
  let result: any = null; try { result = JSON.parse(r.stdout); } catch { /* no result */ }
  assert.ok(result, 'the judge printed a result');
  const open = describe('capability', result.findings, result);
  assert.equal(verdictOf('capability', result.findings, result), 'PASS', open.length + ' finding(s) about the capabilities not PASS: ' + open.slice(0, 12).join('; '));
});
