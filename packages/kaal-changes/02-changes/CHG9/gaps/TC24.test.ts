/*---
id: TC24
guid: 8482f8e7-06be-464d-be27-749fddedc996
verifies: [d5b17a2b-40b0-424a-9e44-f166b3c05501]
---*/
// Change Test Case of CHG9: it verifies the delta of GAP2 directly and dies with the Change. It executes no Test Case and reads no Observer report.
// Delta: the package has a release readiness record.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('TC24: the package has a release readiness record that names its version and no second status', () => {
  const file = join(pkg, '14-operations', 'release-readiness.md');
  assert.ok(existsSync(file), 'the record exists');
  const text = readFileSync(file, 'utf8');
  assert.ok(text.includes(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).version), 'it names the version of package.json');
  assert.doesNotMatch(text, /^status:/m);
});
