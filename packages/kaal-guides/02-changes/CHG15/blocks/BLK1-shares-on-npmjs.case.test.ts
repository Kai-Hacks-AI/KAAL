/*---
id: TC55
guid: 5066a455-837b-41a1-8462-64a71470256e
verifies: [cafcff1a-1f2a-48e5-b995-ce32aa326172]
---*/
// Reads a supplied registry packument for @kaihacksai/kaal-shares; never launches npm. Missing evidence is UNKNOWN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const WANT = '0.0.1-rc.0';

test('BLK1: @kaihacksai/kaal-shares@0.0.1-rc.0 is on npmjs', (context) => {
  const file = process.env.KAAL_REGISTRY_PACKUMENT;
  if (!file) return context.todo('UNKNOWN: no registry packument supplied (KAAL_REGISTRY_PACKUMENT)');
  let doc: any;
  try { doc = JSON.parse(readFileSync(file, 'utf8')); } catch { return context.todo('UNKNOWN: the packument cannot be read'); }
  if (doc?.name !== '@kaihacksai/kaal-shares') return context.todo('UNKNOWN: the packument is not for @kaihacksai/kaal-shares');
  assert.ok(doc.versions && WANT in doc.versions, `${WANT} is not published`);
  assert.ok(doc.versions[WANT]?.dist?.integrity, 'the published version carries an integrity');
});
