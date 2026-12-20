/*---
id: TC610
guid: c0ea9fbc-61c5-4261-8497-663db0554d83
verifies: [dca1a9ab-4143-4196-b335-01372f9322ab]
---*/
// Change Case of CHG34: it dies with the Change. It reads the workflow source.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const src = readFileSync(new URL('../../../../13-source/github/workflows/kaal-releases.yml', import.meta.url), 'utf8');

test('GAP1: the package is installed before Pick', () => {
  const install = src.indexOf('npm ci --ignore-scripts --prefix packages/kaal-releases');
  const pick = src.indexOf('packages-tool.sh pick packages/kaal-releases');
  assert.ok(install > -1, 'the workflow installs the package');
  assert.ok(pick > -1, 'the workflow picks the package');
  assert.ok(install < pick, 'the installation comes before Pick');
  assert.match(src, /if \[ -f packages\/kaal-releases\/package-lock\.json \]/, 'only a package with a lockfile is installed');
});
