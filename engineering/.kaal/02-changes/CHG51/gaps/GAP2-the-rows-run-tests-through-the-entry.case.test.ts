/*---
id: TC643
guid: f628cc1e-f032-4006-a2a1-255d38846ee3
verifies: [532eeb06-bb3b-43bc-b0c2-c0d0c6377f31]
---*/
// Change Test Case of CHG51: it dies with the Change. It reads the two workflow sources as data and runs nothing.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../../13-source/github/workflows/', import.meta.url);

test('GAP2: the TESTS rows obtain the entry from tests-bin.sh and keep the call shape', () => {
  for (const f of ['kaal-tests.yml', 'kaal-guides.yml']) {
    const w = readFileSync(new URL(f, dir), 'utf8');
    assert.match(w, /tests-bin\.sh/, f + ': the entry comes from tests-bin.sh');
    assert.match(w, /kaal-tests\(\)\s*\{/, f + ': one function named kaal-tests runs the entry');
    assert.match(w, /kaal-tests\s+(verify|observe)\b/, f + ': a call keeps the shape kaal-tests verify|observe');
    assert.doesNotMatch(w, /packages\/kaal-tests\/skills\//, f + ': no source path of TESTS is left');
  }
});
