/*---
id: TC615
guid: aa7b4bdd-d49b-4fea-8d4d-e588eae2305b
verifies: [f72de0d1-fc83-4d75-9206-905dff3de915]
---*/
// Change Case of CHG37: it dies with the Change. Same real steps and fake registry as TC614.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { confirm } from './confirm-run.ts';

test('GAP2: latest on a prerelease of a later version is a failure when no first publication was declared', { timeout: 300000 }, async () => {
  const r = await confirm({ distTags: { next: '0.0.1-rc.1', latest: '0.0.2-rc.0' } });
  assert.equal(r.result?.outcome, 'FAIL', r.err);
  assert.match(r.summary, /latest points at the prerelease 0\.0\.2-rc\.0/);
});

test('GAP2: latest on a prerelease below 0.0.1 is not a finding', { timeout: 300000 }, async () => {
  const r = await confirm({ distTags: { next: '0.0.1-rc.1', latest: '0.0.1-rc.0' } });
  assert.doesNotMatch(r.summary, /latest points at the prerelease/);
});

test('GAP2: latest on the stable line is not a finding', { timeout: 300000 }, async () => {
  const r = await confirm({ distTags: { next: '0.0.1-rc.1', latest: '0.0.0' } });
  assert.doesNotMatch(r.summary, /latest points at the prerelease/);
});
