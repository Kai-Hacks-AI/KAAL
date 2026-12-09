/*---
id: TC54
guid: a311173d-ae58-4586-92b4-13570f6e83da
verifies: [86641c1f-dc13-4a02-9876-272d0b102598]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const cases = [];
const walk = dir => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'vendor', 'fixtures'].includes(entry.name)) continue;
    const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir);
    if (entry.isDirectory()) walk(path);
    else if (entry.name.endsWith('.test.mjs')) cases.push(path);
  }
};
walk(new URL('11-requirements/', root));
for (const dir of ['03-changes/', '02-changes/']) if (existsSync(new URL(dir, root))) walk(new URL(dir, root));

test('TC54 verifies CHG23/GAP2: only the end to end Cases run the real setup', () => {
  const real = cases.filter(path => /\bsetup\b[^;]*from\s+['"][^'"]*fixtures\/pick-pack\.mjs/.test(readFileSync(path, 'utf8')));
  // CHG24 amendment 2: TC56 runs the real setup once more, because reuse of a prepared tool tarball in that tier can only be shown by running it.
  const exception = /\/03-changes\/CHG24\/gaps\/GAP2-tool-tarball-created-once\.case\.test\.mjs$/;
  for (const path of real.filter(path => !exception.test(path.pathname))) assert.match(path.pathname, /\/11-requirements\/e2e\//, `${path.pathname} runs the real setup outside e2e`);
});

test('TC54 verifies CHG23/GAP2: the independent install sits alone in the e2e scope', () => {
  assert.equal(existsSync(new URL('11-requirements/T6-independent-install.test.mjs', root)), false);
  assert.equal(existsSync(new URL('11-requirements/e2e/T6-independent-install.test.mjs', root)), true);
  assert.deepEqual(readdirSync(new URL('11-requirements/e2e/', root)).filter(name => name.endsWith('.test.mjs')), ['T6-independent-install.test.mjs']);
});
