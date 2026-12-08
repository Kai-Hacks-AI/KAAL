/*---
id: TC52
guid: 64f59926-50a2-4599-863d-1c928b389b43
verifies: [d0840557-abec-4a1f-865c-334efd7b2fc3]
---*/
// Change Case of CHG15: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../11-requirements/', import.meta.url);

test('TC52 verifies GAP2: the GitHub and destination Cases import no fake and take their endpoint from the run', () => {
  for (const name of ['TC7.test.ts', 'TC8.test.ts', 'TC20.test.ts']) {
    const source = readFileSync(new URL(name, dir), 'utf8');
    assert.doesNotMatch(source, /from '\.\/fixtures-[\w-]+\/fake-/, `${name} imports a fake`);
    assert.match(source, /process\.env\.HOSTS_TARGET_/, `${name} reads its endpoint from the run`);
  }
});
