/*---
id: K2
guid: 1274065c-96f5-4774-b8e6-62830d362f67
verifies: [342beafc-b62a-4bc0-81a8-3eab76edc331]
---*/
// target Cases are in the solution's test-cases, change-only Cases in the Change
// A target Case sits beside its target: in the same folder as every target it verifies (the agreed Case standard, #3872).
// RED at the C1 amendment 2: k2 does not yet flag a target Case that is not beside its target; the DO adds that and moves the Cases.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { k2, standard, target } from './conformance.ts';

test('K2: target Cases sit beside their target, change-only Cases in the Change', () => {
  assert.ok(existsSync(standard), 'the container standard exists: skills/kaal-changes/references/change.md');
  assert.deepEqual(k2(), [], `${target} conforms`);
});

// A package of one requirement and one target Case, beside the requirement or in another folder.
function pkg(folder: string): string {
  const root = mkdtempSync(join(tmpdir(), 'k2-'));
  const [req, cas] = [randomUUID(), randomUUID()];
  const put = (rel: string, text: string) => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), text); };
  put('11-requirements/REQ1.md', `---\nid: REQ1\nguid: ${req}\n---\n`);
  put(`${folder}/T1.test.ts`, `/*---\nid: T1\nguid: ${cas}\nverifies: [${req}]\n---*/\n`);
  return root;
}

test('K2: a target Case in another folder than its target is flagged, one beside it is not', () => {
  assert.deepEqual(k2(pkg('11-requirements')), [], 'a Case beside its requirement conforms');
  assert.equal(k2(pkg('11-requirements/test-cases')).length, 1, 'a Case in a subfolder is not beside its target');
});
