/*---
id: TC46
guid: 8c42317b-f3f0-4cbb-aee1-9594b0f0ca54
verifies: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---*/
// Engineering Case of the workflow standard (standard.md). It reads the workflow sources of this folder.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('./', import.meta.url);
// Transitional, a ratchet: a workflow that predates the standard is listed with the Change whose DO brings it to it. The DO removes its line; nothing may be added.
const until: Record<string, string> = { 'kaal-guides.yml': 'CHG23', 'kaal-tests.yml': 'the KAAL tests workflow Change' };
const all = readdirSync(dir).filter((f) => /^kaal-.*\.yml$/.test(f) && !(f in until));

test('the standard holds for every KAAL workflow of this folder', () => {
  assert.ok(all.length > 0, 'the workflows are listed');
  for (const f of all) {
    const w = readFileSync(new URL(f, dir), 'utf8');
    assert.match(w, /decision=/, f + ': the identify job outputs its decision as data');
    for (const k of ['changed', 'files', 'rows']) assert.match(w, new RegExp('\\b' + k + ':'), f + ': the decision carries ' + k);
    assert.match(w, /result=/, f + ': the rows output their result as data');
    for (const k of ['outcome', 'counts', 'failed', 'artifact']) assert.match(w, new RegExp('\\b' + k + ':'), f + ': the result carries ' + k);
    for (const o of ['PASS', 'FAIL', 'UNKNOWN', 'ERROR']) assert.ok(w.includes(o), f + ': the outcome can say ' + o);
    assert.match(w, /GITHUB_STEP_SUMMARY/, f + ': a job summary shows it to a person');
    assert.doesNotMatch(w, /name:[^\n]*\$\{\{ *matrix\./, f + ': a row that may be required has no matrix name');
  }
});
