/*---
id: TC46
guid: 2679487a-6535-4b60-b829-e72a099e6551
verifies: [ee15ecc2-b484-4ff1-89d8-2750caab6877]
---*/
// Change Case of CHG13: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
const source = fileURLToPath(new URL('../../../13-source/', import.meta.url));
test('TC46 verifies GAP1: HOSTS holds no declaration folder and does not name the Publisher in its source', () => {
  assert.equal(existsSync(source + 'github-apps'), false);
  const named = readdirSync(source).filter((f) => f.endsWith('.ts')).filter((f) => /publisher/i.test(readFileSync(source + f, 'utf8')));
  assert.deepEqual(named, []);
});
