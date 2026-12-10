/*---
id: TC15
guid: 2245921b-cc49-448e-87a7-a73e5ff07443
verifies: [05f5f327-4e6f-4e56-a881-ea5e858867d9]
---*/
// Change Case of CHG7: it verifies the delta of G2 directly and dies with the Change. It executes no Case and reads no Observer report.
// Delta: the script offers verify self and the package depends on SHARES.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..', '..');
const json = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));

test('TC15: the script offers verify self and SHARES is bundled', () => {
  const source = join(pkg, '13-source', 'skills', 'kaal-changes', 'scripts', 'kaal-changes.ts');
  assert.ok(existsSync(source), 'the script source exists');
  assert.ok(readFileSync(source, 'utf8').includes('verify'), 'the script handles verify self');
  assert.ok(json.dependencies?.['@kaihacksai/kaal-shares'], 'SHARES is a dependency');
});
