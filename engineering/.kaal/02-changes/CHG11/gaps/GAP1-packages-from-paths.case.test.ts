/*---
id: TC25
guid: 26df426a-6160-4cc8-a5b9-16f1884d1061
verifies: [ab2bb464-c560-4b50-8c62-e5df993fd582]
---*/
// Change Case of CHG11: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../wiring/workflows/', import.meta.url);
const src = (f: string) => readFileSync(new URL(f, dir), 'utf8');

test('GAP1: every workflow selects through the shared declaration-based selection and no package is named', () => {
  for (const f of ['kaal-tests.yml', 'kaal-controls.yml']) {
    const y = src(f);
    assert.match(y, /select-packages\.mjs/, `${f} selects its own targets`);
    assert.doesNotMatch(y, /packages\/kaal-(boots|changes|packages|plans|reviews|shares|tests|detects|controls|guards)\b(?!\/skills)/, `${f} names no package`);
  }
  assert.match(readFileSync(new URL('../../../ci/select-packages.mjs', import.meta.url), 'utf8'), /kaal-packages[^\n]*\blist\b/, 'the selection reads the declarations');
});
