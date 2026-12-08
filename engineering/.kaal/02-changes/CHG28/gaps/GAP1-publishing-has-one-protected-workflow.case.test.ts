/*---
id: TC49
guid: 5b9c2e71-0d4f-4a86-b3a1-7e6f8d2c0914
verifies: [a35d8f42-6e0c-4b7b-8d13-5f2c9e1b4a60]
---*/
// Change Case of CHG28: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../wiring/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
const job = y.slice(y.indexOf('\n  publish:'));

test('GAP1: the workflow is named, manual only, and holds no secret', () => {
  assert.match(y, /^name: KAAL publishing$/m);
  assert.match(y, /^on:\n {2}workflow_dispatch:/m);
  assert.doesNotMatch(y.slice(0, y.indexOf('jobs:')), /pull_request|push:|schedule:|merge_group/, 'only a person starts it');
  assert.doesNotMatch(y, /NPM_TOKEN|NODE_AUTH_TOKEN|secrets\./, 'no long-lived registry token');
});

test('GAP1: only the publish job can write an identity token, and it waits in the protected environment', () => {
  assert.match(y.slice(0, y.indexOf('jobs:')), /permissions:\n {2}contents: read/);
  assert.match(job, /environment: publishing/);
  assert.equal((y.match(/id-token: write/g) ?? []).length, 1, 'one job holds id-token: write');
});

test('GAP1: Pack, Ship, publish with provenance of the verified tarball, then Confirm, in that order', () => {
  const at = (s: string) => { const i = job.indexOf(s); assert.ok(i >= 0, `${s} is in the job`); return i; };
  const order = [at('kaal-packages.mjs pick'), at('kaal-packages.mjs pack'), at('kaal-packages.mjs ship'), at('npm publish'), at('npm view')];
  assert.deepEqual(order, [...order].sort((a, b) => a - b), 'pick, pack, ship, publish, confirm');
  assert.match(job, /npm publish "\$TARBALL" --provenance --tag "\$DIST_TAG"/, 'the verified tarball, with provenance and an explicit dist-tag');
  assert.doesNotMatch(job, /--tag latest|npm publish\s*$/m, 'never the default dist-tag, never a rebuilt package');
});
