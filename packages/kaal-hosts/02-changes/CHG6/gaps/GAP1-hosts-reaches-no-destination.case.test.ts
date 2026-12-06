/*---
id: TC19
guid: 7d3a5c10-92e4-4b6f-8a1d-e40f6b2c9d57
verifies: [2b7d9e44-81c3-4a06-b5f2-7c1e90d3a6b8]
---*/
// Change Case of CHG6: tests the delta only (HOSTS reads and retrieves from a destination). It runs and reads no other Case.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fakeRegistry } from '../../../11-requirements/fixtures-destination/fake-registry.ts';
import { bytes, integrityOf, name, read, retrieve, version } from '../../../11-requirements/fixtures-destination/run.ts';

test('TC19 verifies GAP1: HOSTS reads what a destination holds and retrieves the held bytes', async () => {
  const reg = await fakeRegistry({ packages: { [name]: { versions: { [version]: { integrity: integrityOf(bytes), tarball: bytes } }, tags: { next: version } } } });
  try {
    const r = await read(reg.origin);
    assert.equal(r.result?.detail?.state, 'published', r.stdout || r.stderr);
    const got = await retrieve(reg.origin, mkdtempSync(join(tmpdir(), 'hosts-gap-')));
    assert.deepEqual(readFileSync(got.result.detail.path), bytes);
  } finally { await reg.close(); }
});
