/*---
id: TC88
guid: b7a51a75-1021-4e1a-84f4-c09d2000e1c9
verifies: [f815b814-39e4-46a9-82d0-e29db891cd65]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const declared = manifest.dependencies?.['@kaihacksai/kaal-hosts'];
const supplied = process.env.KAAL_REGISTRY_VIEW;

// The block Case reads a supplied `npm view @kaihacksai/kaal-hosts@<version> --json` result and never reaches the registry itself.
// Missing, unreadable or incomplete evidence is UNKNOWN, never GREEN.
test('BLK1: the registry holds the HOSTS version PACKAGES declares', { todo: supplied === undefined || !existsSync(supplied) ? 'no registry view supplied: UNKNOWN' : false }, () => {
  assert.ok(declared, 'the manifest declares HOSTS');
  assert.ok(supplied && existsSync(supplied), 'a registry view is supplied');
  const view = JSON.parse(readFileSync(supplied, 'utf8'));
  assert.equal(view.name, '@kaihacksai/kaal-hosts');
  assert.equal(view.version, declared, 'the published version is the declared one');
  assert.match(view.dist?.integrity ?? '', /^sha512-/, 'the view carries the published integrity');
});
