/*---
id: TC707
guid: 81582524-ffad-4b5b-b355-9b8d452a5594
verifies: [daa0b9f5-89ea-4ddf-a532-8b295aff851a]
---*/
// Change Case: it lives in the Change, verifies the gap and dies with CHG14. It tests the delta and neither runs nor reads another Case.
// Pass criterion: the lockfile resolves @kaihacksai/kaal-shares from the npm registry with an integrity, and no lockfile entry for it points at a file or a tarball in the repository. A lockfile that resolves from the registry can only exist because SHARES is published.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');

test('GAP1: the lockfile resolves SHARES from the registry', () => {
  const lock = JSON.parse(readFileSync(join(pkg, 'package-lock.json'), 'utf8'));
  const entry = lock.packages?.['node_modules/@kaihacksai/kaal-shares'];
  assert.ok(entry, 'the lockfile holds SHARES');
  assert.match(entry.resolved ?? '', /^https:\/\/registry\.npmjs\.org\//, 'resolved from the npm registry');
  assert.match(entry.integrity ?? '', /^sha(256|512)-/, 'with an integrity');
  assert.doesNotMatch(JSON.stringify(lock.packages?.[''] ?? {}), /file:|vendor\//, 'no file or vendor specifier');
});
