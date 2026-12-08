/*---
id: TC5
guid: 10287abd-081f-4fbe-b547-8f18dfb385ac
verifies: [e90ff4e3-ec3a-4528-aad7-d547def53f77]
---*/
// Change Case of CHG2: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkGitHubApp } from '@kaihacksai/kaal-hosts';

const declarations = fileURLToPath(new URL('../../../13-source/github-apps/', import.meta.url));

test('TC5 verifies GAP2: HOSTS has a Publisher declaration whose logo and abilities are sound', () => {
  const r = checkGitHubApp({ app: 'publisher', declarations });
  assert.equal(r.outcome, 'PASS', JSON.stringify(r));
  assert.equal(r.diagnostics[0]?.code, 'verified');
});
