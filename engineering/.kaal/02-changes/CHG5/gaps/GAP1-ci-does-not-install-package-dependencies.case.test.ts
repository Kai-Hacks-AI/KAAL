/*---
id: TC10
guid: 77e5d36b-d8ef-4a33-ad16-d43044c2d51c
verifies: [1edea3a3-4c5b-45d4-a817-d977e665df48]
---*/
// Change Case of CHG5: it dies with the Change. It reads the workflow sources of Engineering's wiring and runs nothing.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../../13-source/github/workflows/', import.meta.url);

test('GAP1: every workflow source that verifies a package installs that package\'s own locked dependencies first, scripts off', () => {
  const found = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f))
    .map((f) => ({ f, text: readFileSync(new URL(f, dir), 'utf8') }))
    .filter(({ text }) => /kaal-tests(\.mjs)?\s+verify/.test(text));
  assert.ok(found.length > 0, 'no workflow source runs `kaal-tests verify`');
  for (const { f, text } of found) {
    const install = text.search(/npm ci[^\n]*--ignore-scripts[^\n]*--prefix\s+\S*packages\//);
    assert.ok(install >= 0, `${f} does not install a package's own dependencies (npm ci --ignore-scripts --prefix packages/<name>)`);
    assert.ok(install < text.search(/kaal-tests(\.mjs)?\s+verify/), `${f} installs after it verifies`);
    assert.match(text, /package-lock\.json/, `${f} does not guard the install by the package's lockfile`);
  }
});
