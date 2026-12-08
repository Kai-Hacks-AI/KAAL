/*---
id: TC8
guid: d468c69c-4eb0-4fc6-ae6e-cbfc8b09f489
verifies: [95b1ccc7-b539-4215-9ac8-0203e3c2d298]
hosts:
  abstraction: github
target: [fake]
---*/
// REQ5, through the public library only: a declared App that may create a release tag does so, and nothing else to a tag.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { scenario, unknownBecause } from './fixtures-tag/target.ts';
import { codes, createTag, sha, tag } from './fixtures-tag/run.ts';

// The run chooses the target. A Case that supports only the fake is UNKNOWN against anything else, and when the run chose nothing.
const target = process.env.HOSTS_TARGET_GITHUB;
const skip = unknownBecause(['fake'], target);

const writes = (seen: { method: string; path: string }[]) => seen.filter((s) => s.method !== 'GET' && !s.path.includes('access_tokens'));

test('TC8 verifies REQ5: a release tag is created at the given commit, as one POST and nothing else', { skip }, async () => {
  const gh = await scenario(target, { appId: 4242 });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.outcome, 'PASS');
    const created = writes(gh.seen);
    assert.equal(created.length, 1);
    assert.equal(created[0]!.method, 'POST');
    assert.deepEqual(gh.seen.find((s) => s.path === '/repos/o/r/git/refs')!.body, { ref: `refs/tags/${tag}`, sha });
    assert.deepEqual(r.detail, { tag, sha, repo: 'o/r', created: true });
  } finally { await gh.close(); }
});

for (const [why, args, code] of [
  ['a name outside the given pattern', { tag: 'v1.0.0' }, 'tag-outside-pattern'],
  ['no pattern', { pattern: '' }, 'no-pattern'],
  ['an App that is not declared to create release tags', { app: 'nothing' }, 'app-may-not-create-tags'],
] as const) {
  test(`TC8 verifies REQ5: ${why} is refused and nothing is written`, { skip }, async () => {
    const gh = await scenario(target, { appId: 4242 });
    try {
      const r = await createTag(gh.origin, args);
      assert.equal(r.outcome, 'FAIL');
      assert.ok(codes(r).includes(code));
      assert.equal(writes(gh.seen).length, 0);
    } finally { await gh.close(); }
  });
}

test('TC8 verifies REQ5: an existing tag is never moved, deleted or recreated', { skip }, async () => {
  const gh = await scenario(target, { appId: 4242, existingTags: [tag] });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.outcome, 'FAIL');
    assert.ok(codes(r).includes('tag-exists'));
    assert.equal(writes(gh.seen).length, 0);
  } finally { await gh.close(); }
});

// The creation is reported only when GitHub returns the very ref and commit asked for.
const created = (ref: string, objectSha: string) => ({ 'POST /repos/o/r/git/refs': { status: 201, json: { ref, object: { sha: objectSha } } } });

for (const [why, respond, status, code] of [
  ['a different ref than asked for', created('refs/tags/other', sha), 'FAIL', 'tag-response-mismatch'],
  ['a different commit than asked for', created(`refs/tags/${tag}`, 'f'.repeat(40)), 'FAIL', 'tag-response-mismatch'],
  ['a success answer that names no ref and no commit', { 'POST /repos/o/r/git/refs': { status: 201, json: {} } }, 'UNKNOWN', 'tag-response-malformed'],
  ['a success answer that names a ref but no commit', { 'POST /repos/o/r/git/refs': { status: 201, json: { ref: `refs/tags/${tag}` } } }, 'UNKNOWN', 'tag-response-malformed'],
  ['a refusal GitHub establishes', { 'POST /repos/o/r/git/refs': { status: 422, json: { message: 'Reference already exists' } } }, 'FAIL', 'tag-refused'],
  ['a write that GitHub answers with a server error', { 'POST /repos/o/r/git/refs': { status: 500 } }, 'UNKNOWN', 'tag-write-unconfirmed'],
] as const) {
  test(`TC8 verifies REQ5: ${why} is never reported as created`, { skip }, async () => {
    const gh = await scenario(target, { appId: 4242, respond });
    try {
      const r = await createTag(gh.origin);
      assert.equal(r.outcome, status);
      assert.notEqual(r.outcome, 'ERROR', 'GitHub answered, so this is a result and not an execution error');
      assert.ok(codes(r).includes(code), JSON.stringify(r.diagnostics));
      assert.equal(r.detail, undefined, 'no creation is reported');
      assert.equal(writes(gh.seen).length, 1, 'the one write was tried once and never retried');
    } finally { await gh.close(); }
  });
}

test('TC8 verifies REQ5: when GitHub does not say whether the tag exists, nothing is written and the outcome is UNKNOWN', { skip }, async () => {
  const gh = await scenario(target, { appId: 4242, respond: { [`GET /repos/o/r/git/ref/tags/${encodeURIComponent(tag)}`]: { status: 500 } } });
  try {
    const r = await createTag(gh.origin);
    assert.equal(r.outcome, 'UNKNOWN');
    assert.ok(codes(r).includes('tag-unreadable'));
    assert.equal(writes(gh.seen).length, 0);
  } finally { await gh.close(); }
});
