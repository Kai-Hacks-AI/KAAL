/*---
id: TC27
guid: 75ddae6f-f89c-44f2-aa4e-0e64311f14d9
verifies: [a129ae0b-5a6c-4baa-a4df-6cfa5c6345e2]
---*/
// Change Case of CHG11: it dies with the Change. It reads the workflow source only.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../wiring/workflows/', import.meta.url);
const src = (f: string) => readFileSync(new URL(f, dir), 'utf8');

test('GAP3: each observing workflow prepares (install, compile) before it observes; a failure is UNKNOWN; CI never packs', () => {
  for (const f of ['kaal-tests.yml', 'kaal-controls.yml']) {
    const y = src(f);
    const prep = y.indexOf('prepare-package.mjs');
    assert.ok(prep > -1 && y.indexOf('kaal-tests.mjs') > prep, `${f}: prepare comes before observe`);
    assert.doesNotMatch(y, /kaal-packages\s+(pack|ship)|npm pack|npm publish/);
  }
  const p = readFileSync(new URL('../../../ci/prepare-package.mjs', import.meta.url), 'utf8');
  assert.match(p, /kaalBuild/);
  assert.match(p, /UNKNOWN/);
});
