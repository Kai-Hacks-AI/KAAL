/*---
id: TC4
guid: 447d488e-a08e-44cf-a3dd-a62b41a9da2d
verifies: [12e6534f-6308-442f-9970-8cc63f43adf7]
---*/
// Change Case of CHG2: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkGitHubApp } from '@kaihacksai/kaal-hosts';

const declarations = fileURLToPath(new URL('../../../11-requirements/fixtures-github-apps/valid/', import.meta.url));

test('TC4 verifies GAP1: HOSTS answers checkGitHubApp for an unknown App with failed, not with a crash', () => {
  const r = checkGitHubApp({ app: 'no-such-app', declarations });
  assert.equal(r.outcome, 'FAIL', JSON.stringify(r));
  assert.equal(r.diagnostics[0]?.code, 'failed');
});
