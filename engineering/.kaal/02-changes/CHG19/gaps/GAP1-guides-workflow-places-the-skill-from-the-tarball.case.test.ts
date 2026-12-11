/*---
id: TC37
guid: 40aaf19a-b328-4046-bd56-113fa76cb97e
verifies: [4b215847-d353-4812-8189-027110785b72]
---*/
// Change Case of CHG19: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const y = readFileSync(new URL('../../../../13-source/github/workflows/kaal-guides.yml', import.meta.url), 'utf8');

test('GAP1: a tarball with a dist is placed as before, one without is placed whole as the package dist', () => {
  assert.match(y, /test -d [^\n]*package\/dist/, 'the tarball is asked whether it holds dist/, no version is consulted');
  assert.match(y, /cp -r [^\n]*package\/dist[^\n]*packages\/kaal-shares\/dist/, 'a held dist/ is placed as the package dist');
  assert.match(y, /cp -r "?\$RUNNER_TEMP\/shares\/package(\/\.)?"? +packages\/kaal-shares\/dist/, 'otherwise the whole tarball root is placed as the package dist');
});

test('GAP1: no supplier version is consulted and nothing is skipped or masked', () => {
  assert.doesNotMatch(y, /0\.0\.1-rc\.0|kaal-shares@/);
  assert.doesNotMatch(y, /continue-on-error|\|\|\s*true|--skip|--exclude|--grep/);
});
