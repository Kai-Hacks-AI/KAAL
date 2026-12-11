/*---
id: TC17
guid: faedf3ad-7204-40cd-8a64-eafee76f4f8b
verifies: [d83d8d24-ec5d-409d-90d4-7ef622e667d3]
---*/
// Change Case of CHG8: it dies with the Change. It reads the workflow sources of Engineering's wiring and runs nothing.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../../../../13-source/github/workflows/', import.meta.url);

test("GAP1: every workflow source that runs kaal-tests installs the runner's own locked dependencies first, scripts off", () => {
  const run = /kaal-tests(\.mjs)?\s+(verify|observe)/;
  const found = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f))
    .map((f) => ({ f, text: readFileSync(new URL(f, dir), 'utf8') }))
    .filter(({ text }) => run.test(text));
  assert.ok(found.length > 0, 'no workflow source runs kaal-tests');
  for (const { f, text } of found) {
    const install = text.search(/npm ci[^\n]*--ignore-scripts[^\n]*--prefix\s+(\.\/)?packages\/kaal-tests\s*$/m);
    assert.ok(install >= 0, `${f} does not install the runner's dependencies (npm ci --ignore-scripts --prefix packages/kaal-tests)`);
    assert.ok(install < text.search(run), `${f} installs the runner's dependencies after it runs kaal-tests`);
  }
});
