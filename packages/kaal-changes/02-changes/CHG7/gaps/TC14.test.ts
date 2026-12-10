/*---
id: TC14
guid: 57bb0449-348b-4a37-a180-1b2d6d5837e3
verifies: [de520f65-0ae5-460e-b7ae-ffca2cf895ca]
---*/
// Change Case of CHG7: it verifies the delta of G1 directly and dies with the Change. It executes no Case and reads no Observer report.
// Delta: package.json names the command and its script exists in the Skill source.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const json = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('TC14: bin names the Skill script and the script exists', () => {
  assert.equal(json.bin?.['kaal-changes'], 'skills/kaal-changes/scripts/kaal-changes.js');
  assert.ok(existsSync(join(pkg, '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts')), 'the script source exists');
});
