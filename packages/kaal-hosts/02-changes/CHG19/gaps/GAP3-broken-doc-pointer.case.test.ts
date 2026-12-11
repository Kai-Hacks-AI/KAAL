/*---
id: TC64
guid: 45038586-9308-48b9-b238-bad3b6dcffab
verifies: [7ff07056-a486-4c9d-9d43-8752939c9495]
---*/
// Change Case of CHG19: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const agents = readFileSync(new URL('AGENTS.md', root), 'utf8');

test('TC64 verifies GAP3: AGENTS.md does not point at the unshipped operations folder', () => {
  assert.doesNotMatch(agents, /14-operations/);
});
