/*---
id: TC39
guid: a1ab2b94-b2fe-4a62-8693-bba354daa2a2
verifies: [954dc1d8-ee14-4433-bb92-9722a783c415]
---*/
// Change Case of CHG10: tests the delta only (README.md, LICENSE and AGENTS.md exist and `files` lists AGENTS.md). It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
const root = fileURLToPath(new URL('../../../', import.meta.url));
test('TC39 verifies GAP2: README, LICENSE and AGENTS.md exist and AGENTS.md ships', () => {
  for (const f of ['README.md', 'LICENSE', 'AGENTS.md']) assert.ok(existsSync(root + f), `${f} is missing`);
  assert.ok(JSON.parse(readFileSync(root + 'package.json', 'utf8')).files.includes('AGENTS.md'));
});
