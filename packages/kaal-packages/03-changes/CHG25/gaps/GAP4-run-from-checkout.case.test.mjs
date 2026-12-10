/*---
id: TC66
guid: 598d98cb-c4fc-40bf-87a5-af45e946d3f3
verifies: [e3f9a45f-4d13-4007-aaf2-6a9992c91f26]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const document = fileURLToPath(new URL('../../../14-operations/run-from-checkout.md', import.meta.url));

test('TC66 verifies CHG25/GAP4: the operations document states how to run the verbs and make the tool tarball from a checkout', () => {
  const text = readFileSync(document, 'utf8');
  for (const needle of ['Node 24', '13-source/skills/kaal-packages/scripts/kaal-packages.ts', 'pick', 'pack', 'ship', 'confirm', 'npm pack', '--tool-tarball', 'no seed']) {
    assert.ok(text.includes(needle), `the document names: ${needle}`);
  }
});
