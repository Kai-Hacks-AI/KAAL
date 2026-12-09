/*---
id: TC10
guid: 43aab824-ae83-420a-949c-24b5a6a0fcbb
verifies: [6dbb4dda-c772-4079-b675-7bfef31e6d49]
---*/
// Change Case of CHG3: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fakeGitHub } from '../../../11-requirements/fixtures-tag/fake-github.ts';
import { createTag } from '../../../11-requirements/fixtures-tag/run.ts';

test('TC10 verifies GAP2: the Publisher creates the release tag reference', async () => {
  const gh = await fakeGitHub({ appId: 4242 });
  try {
    await createTag(gh.origin);
    assert.ok(gh.seen.some((s) => s.method === 'POST' && s.path === '/repos/o/r/git/refs'));
  } finally { await gh.close(); }
});
