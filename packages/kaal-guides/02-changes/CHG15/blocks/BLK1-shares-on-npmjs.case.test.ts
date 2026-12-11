/*---
id: TC55
guid: 5066a455-837b-41a1-8462-64a71470256e
verifies: [cafcff1a-1f2a-48e5-b995-ce32aa326172]
---*/
// Reads a supplied registry packument and the lockfile of a clean registry resolution; never launches npm. Missing evidence is UNKNOWN.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const NAME = '@kaihacksai/kaal-shares';
const WANT = '0.0.1-rc.0';

const read = (file: string): any => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return undefined; } };

test('BLK1: @kaihacksai/kaal-shares@0.0.1-rc.0 resolves from npmjs', (context) => {
  const packument = process.env.KAAL_REGISTRY_PACKUMENT;
  const resolution = process.env.KAAL_REGISTRY_RESOLUTION;
  if (!packument) return context.todo('UNKNOWN: no registry packument supplied (KAAL_REGISTRY_PACKUMENT)');
  if (!resolution) return context.todo('UNKNOWN: no clean-resolution lockfile supplied (KAAL_REGISTRY_RESOLUTION)');
  const doc = read(packument);
  const lock = read(resolution);
  if (!doc || doc.name !== NAME) return context.todo('UNKNOWN: the packument cannot be read or is not for ' + NAME);
  if (!lock?.packages) return context.todo('UNKNOWN: the resolution lockfile cannot be read');
  const dist = doc.versions?.[WANT]?.dist;
  assert.ok(dist?.integrity, `${WANT} is not published with an integrity`);
  const entry = lock.packages[`node_modules/${NAME}`];
  assert.ok(entry, 'the clean resolution did not install ' + NAME);
  assert.equal(entry.version, WANT, 'the clean resolution picked another version');
  assert.equal(new URL(entry.resolved).host, 'registry.npmjs.org', 'it did not resolve from npmjs');
  assert.equal(entry.integrity, dist.integrity, 'the resolved integrity is not the published one');
});
