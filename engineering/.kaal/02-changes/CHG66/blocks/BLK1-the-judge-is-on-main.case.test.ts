/*---
id: TC733
guid: cc9f8caf-01b5-4230-97fb-ee994f13664e
verifies: [3f2baac8-ac0b-4c5f-8b5e-aeb8b5d91860]
---*/
// Block Case of CHG66: reads the main of this checkout. The judge of CHG65 is not on main yet: RED, the Change stays blocked.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../../../../../', import.meta.url));

test('BLK1: the judge and item 13 of the standard are present', () => {
  assert.ok(existsSync(repo + 'engineering/13-source/github/scripts/judge-workflows.sh'), 'judge-workflows.sh is present');
  const standard = readFileSync(repo + 'engineering/13-source/github/workflows/standard.md', 'utf8');
  assert.match(standard, /^13\. \*\*Every workflow has an owner/m);
});
