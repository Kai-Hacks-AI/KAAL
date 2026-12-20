/*---
id: TC628
guid: 9db1f420-05d7-4e40-b85e-263698da2774
verifies: [e0967b24-c402-49ca-a184-e149dac83948]
---*/
// Change Test Case of CHG43: it dies with the Change. Amendment 1: the verifier is Engineering's, in its workflow scripts, and its dependencies
// are exactly the offline Sigstore libraries and Foundation (for the digests of the trust material), each pinned exactly and locked with integrity.
// Nothing that fetches a trust root at run time (`sigstore`, `@sigstore/tuf`) may be installed, directly or transitively.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { verifierSource, workflowSource } from './provenance.fixture.ts';

const PINNED = ['@kaihacksai/kaal-foundation', '@sigstore/bundle', '@sigstore/protobuf-specs', '@sigstore/verify'];

test('GAP1: the verifier is a private manifest in Engineering\'s workflow scripts, with exactly its pinned dependencies', () => {
  assert.ok(existsSync(join(verifierSource, 'package.json')), 'a manifest exists in engineering/13-source/github/scripts/provenance');
  const manifest = JSON.parse(readFileSync(join(verifierSource, 'package.json'), 'utf8'));
  assert.equal(manifest.private, true);
  assert.equal(manifest.type, 'module');
  assert.deepEqual(Object.keys(manifest.dependencies ?? {}).sort(), PINNED);
  assert.deepEqual(manifest.devDependencies ?? {}, {}, 'nothing else is installed');
  for (const name of PINNED) assert.match(manifest.dependencies[name], /^\d+\.\d+\.\d+$/, `${name} is pinned exactly, no range`);
});

test('GAP1: the lockfile holds each pinned version with its integrity, and nothing that fetches a trust root', () => {
  const manifest = JSON.parse(readFileSync(join(verifierSource, 'package.json'), 'utf8'));
  const lock = JSON.parse(readFileSync(join(verifierSource, 'package-lock.json'), 'utf8'));
  assert.ok(lock.lockfileVersion >= 3);
  for (const name of PINNED) {
    const entry = lock.packages[`node_modules/${name}`];
    assert.equal(entry?.version, manifest.dependencies[name], `${name} is locked at the pinned version`);
    assert.match(entry.integrity, /^sha512-/, `${name} carries its integrity`);
  }
  for (const [path, entry] of Object.entries<any>(lock.packages)) {
    if (path === '') continue;
    assert.match(entry.integrity ?? '', /^sha512-/, `${path} carries its integrity`);
    assert.doesNotMatch(path, /node_modules\/(sigstore|@sigstore\/tuf|tuf-js)$/, `${path} would fetch a trust root at run time`);
  }
});

test('GAP1: the Confirm job installs the verifier once, from its lockfile, without scripts', () => {
  const w = readFileSync(workflowSource, 'utf8');
  const job = w.slice(w.indexOf('  confirm-publishing:'));
  assert.equal(job.match(/npm ci --ignore-scripts --prefix \.github\/scripts\/provenance/g)?.length, 1);
  assert.doesNotMatch(w, /npm (install|i) [^\n]*provenance/, 'never an install that may move the lockfile');
});
