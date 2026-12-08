/*---
id: TC2
guid: 9ddd7eeb-a41c-4d82-89d5-077e3f8cc1d5
verifies: [28ea262f-01bd-4ca7-9c1c-fc7f9085aad9]
---*/
// Enduring Case of REQ2, beside it, through the public library only. Fixtures sit beside the Case.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkGitHubApp } from '@kaihacksai/kaal-hosts';

const folder = (name: string) => fileURLToPath(new URL(`./fixtures-github-apps/${name}/`, import.meta.url));
const check = (app: string, dir = 'valid') => checkGitHubApp({ app, declarations: folder(dir) });

test('TC2 verifies REQ2: a sound declaration is verified', () => {
  const r = check('sound');
  assert.equal(r.outcome, 'PASS', JSON.stringify(r));
  assert.deepEqual(r.diagnostics.map((d) => d.code), ['verified']);
});

for (const [name, why] of [['unknown-ability', 'an ability outside the vocabulary'],  ['logo-not-square', 'a logo that is not square'], ['github-words', 'a GitHub permission word']] as const) {
  test(`TC2 verifies REQ2: ${why} fails`, () => {
    const r = check(name);
    assert.equal(r.outcome, 'FAIL');
    assert.equal(r.diagnostics[0]?.code, 'failed');
  });
}

test('TC2 verifies REQ2: an App id shared with another declaration fails, in its own scenario', () => {
  const r = check('second', 'duplicate');
  assert.equal(r.outcome, 'FAIL');
  assert.equal(r.diagnostics[0]?.code, 'failed');
});
