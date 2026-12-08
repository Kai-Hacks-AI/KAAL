/*---
id: TC37
guid: 40aaf19a-b328-4046-bd56-113fa76cb97e
verifies: [4b215847-d353-4812-8189-027110785b72]
---*/
// Change Case of CHG19: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../wiring/workflows/kaal-guides.yml', import.meta.url), 'utf8');

test('GAP1: skills/ is placed from the tarball, only when the tarball holds it', () => {
  assert.match(y, /test -d [^\n]*package\/skills/, 'the tarball is asked whether it holds skills/');
  assert.match(y, /cp -r [^\n]*package\/skills[^\n]*packages\/kaal-shares\/skills/, 'skills/ is placed where the SHARES Cases read it');
});

test('GAP1: dist/ is still placed the same way', () => {
  assert.match(y, /test -d [^\n]*package\/dist/);
  assert.match(y, /cp -r [^\n]*package\/dist[^\n]*packages\/kaal-shares\/dist/);
});

test('GAP1: no supplier version is consulted and nothing is skipped or masked', () => {
  assert.doesNotMatch(y, /0\.0\.1-rc\.0|kaal-shares@/);
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true|--skip|--exclude|--grep/);
});
