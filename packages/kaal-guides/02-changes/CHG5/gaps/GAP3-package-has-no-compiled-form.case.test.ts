/*---
id: TC22
guid: a72cfdc0-8e4f-46c6-8e5e-a6e40c67101a
verifies: [b244419b-bb4f-48d6-a1c9-9ecaf85b102d]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('GAP3: a TypeScript project exists and bin names the compiled script', () => {
  assert.ok(existsSync(join(pkg, 'tsconfig.json')), 'tsconfig.json exists');
  const bin = typeof manifest.bin === 'string' ? manifest.bin : manifest.bin?.['kaal-guides'];
  assert.equal(bin, 'skills/kaal-guides/scripts/kaal-guides.js');
});
