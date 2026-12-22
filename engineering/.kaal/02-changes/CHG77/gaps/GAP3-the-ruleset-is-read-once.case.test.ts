/*---
id: TC785
guid: af771144-1031-47c9-a5e0-2f019df31b64
verifies: [10be9d71-dcfd-48a9-82ae-f19f448378b6]
---*/
// Change Test Case of CHG77: it dies with the Change. It reads the source workflow.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const wf = readFileSync(new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url), 'utf8');

test('GAP3: the rulesets are read in one place, by one rule', () => {
  const reads = wf.split('\n').filter((l) => !/^\s*#/.test(l) && /\/rulesets/.test(l));
  assert.ok(reads.length >= 1, 'the block still reads the live rulesets');
  assert.ok(reads.every((l) => /curl/.test(l)), 'every read is the block\'s curl read, none is a second gh api read');
  assert.ok(!/RULESET_FILE|candidate\.json/.test(wf), 'the copied ruleset file of the second read is gone');
});

test('GAP3: protection.json is derived from the observation and says verified only on PASS', () => {
  const l = wf.split('\n').find((x) => /protection\.json/.test(x) && /release-tag-immutability/.test(x) && !/tag-protection\.json/.test(x));
  assert.ok(l, 'protection.json is written');
  assert.match(l!, /tag-protection\.json|\$obs|--slurpfile/, 'from the observation');
  assert.doesNotMatch(l!, /verified: true/, 'not a literal');
});
