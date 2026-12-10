/*---
id: TC9
guid: 336fcc1e-dc67-48b6-8440-bae3ff65c334
verifies: [a9bd0eb9-ea28-4f62-9a48-1b19167334bb]
---*/
// Change Case of CHG3: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fakeGitHub } from '../../../11-requirements/fixtures-tag/fake-github.ts';
import { createTag } from '../../../11-requirements/fixtures-tag/run.ts';

test('TC9 verifies GAP1: the Publisher asks GitHub for an installation token', async () => {
  const gh = await fakeGitHub({ appId: 4242 });
  try {
    await createTag(gh.origin);
    assert.ok(gh.seen.some((s) => s.method === 'POST' && s.path === '/app/installations/7/access_tokens'));
  } finally { await gh.close(); }
});
