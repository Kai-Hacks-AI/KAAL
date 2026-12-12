/*---
id: TC644
guid: 7cd2d9a1-c65d-4855-905c-d27a33f5b683
verifies: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---*/
// Permanent Engineering Case of the workflow standard (STD1 item 12): a workflow reaches a capability only through the entry its
// package declares or through an Engineering script, never through a repository source path of the package. It reads the workflow sources
// of this folder as data. It is the Engineering Case that verifies TESTS BLK2 (TESTS TC708 names it).
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('./', import.meta.url);
const reach = /packages\/[\w-]+\/(skills|13-source)\/[\w./-]*\.(mjs|js|ts)/;

test('no workflow source runs a package from a repository source path', () => {
  const all = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f));
  assert.ok(all.length > 0, 'the workflow sources are listed');
  for (const f of all) {
    const bad = readFileSync(new URL(f, dir), 'utf8').split('\n').filter((l) => !/^\s*#/.test(l) && reach.test(l));
    assert.deepEqual(bad, [], f + ': a line reaches into a package source path');
  }
});
