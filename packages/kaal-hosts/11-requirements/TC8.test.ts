/*---
id: TC8
guid: d468c69c-4eb0-4fc6-ae6e-cbfc8b09f489
verifies: [95b1ccc7-b539-4215-9ac8-0203e3c2d298]
---*/
// REQ5, through the public command only: a declared App that may create a release tag does so, and nothing else to a tag.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fakeGitHub } from './fixtures-tag/fake-github.ts';
import { codes, createTag, sha, tag } from './fixtures-tag/run.ts';

const writes = (seen: { method: string; path: string }[]) => seen.filter((s) => s.method !== 'GET' && !s.path.includes('access_tokens'));

test('TC8 verifies REQ5: a release tag is created at the given commit, as one POST and nothing else', async () => {
  const gh = await fakeGitHub({ appId: 4242 });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.status, 0, r.stderr);
    const created = writes(gh.seen);
    assert.equal(created.length, 1);
    assert.equal(created[0]!.method, 'POST');
    assert.deepEqual(gh.seen.find((s) => s.path === '/repos/o/r/git/refs')!.body, { ref: `refs/tags/${tag}`, sha });
    assert.deepEqual(r.result.detail, { tag, sha, repo: 'o/r', created: true });
  } finally { await gh.close(); }
});

for (const [why, args, code] of [
  ['a name outside the given pattern', { tag: 'v1.0.0' }, 'tag-outside-pattern'],
  ['no pattern', { pattern: '' }, 'no-pattern'],
  ['an App that is not declared to create release tags', { app: 'nothing' }, 'app-may-not-create-tags'],
] as const) {
  test(`TC8 verifies REQ5: ${why} is refused and nothing is written`, async () => {
    const gh = await fakeGitHub({ appId: 4242 });
    try {
      const r = await createTag(gh.origin, args);
      assert.equal(r.status, 1);
      assert.ok(codes(r).includes(code));
      assert.equal(writes(gh.seen).length, 0);
    } finally { await gh.close(); }
  });
}

test('TC8 verifies REQ5: an existing tag is never moved, deleted or recreated', async () => {
  const gh = await fakeGitHub({ appId: 4242, existingTags: [tag] });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.status, 1);
    assert.ok(codes(r).includes('tag-exists'));
    assert.equal(writes(gh.seen).length, 0);
  } finally { await gh.close(); }
});
