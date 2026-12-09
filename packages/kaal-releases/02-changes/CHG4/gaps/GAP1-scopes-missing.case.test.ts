/*---
id: TC8
guid: 6ee91213-ccf1-4790-855b-25de12ce9fa9
verifies: [18ec2ae7-c560-4ab0-8eee-c3335ad0d953]
---*/
// Change Case of CHG4 (dies with the Change): the package declares the three test scripts Engineering's verify releases runs. Imports nothing outside node:*. RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('GAP1: the package declares test:source, test:changes and test:releases', () => {
  const scripts = (JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')) as { scripts?: Record<string, string> }).scripts ?? {};
  for (const name of ['test:source', 'test:changes', 'test:releases']) assert.ok(scripts[name], `package.json declares no ${name}`);
});
