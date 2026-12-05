/*---
id: TC2
guid: 9ddd7eeb-a41c-4d82-89d5-077e3f8cc1d5
verifies: [28ea262f-01bd-4ca7-9c1c-fc7f9085aad9]
---*/
// Enduring Case of REQ2, beside it, through the public command only. Fixtures sit beside the Case.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../13-source/kaal-hosts.ts', import.meta.url));
const folder = (name: string) => fileURLToPath(new URL(`./fixtures-github-apps/${name}/`, import.meta.url));
const check = (name: string, dir = 'valid') => spawnSync(process.execPath, [command, 'github-app', 'check', name, '--declarations', folder(dir)], { encoding: 'utf8' });

test('TC2 verifies REQ2: a sound declaration is verified', () => {
  const r = check('sound');
  assert.equal(r.status, 0, r.stderr || r.stdout);
  assert.match(r.stdout, /verified/);
});

for (const [name, why] of [['unknown-ability', 'an ability outside the vocabulary'],  ['logo-not-square', 'a logo that is not square'], ['github-words', 'a GitHub permission word']] as const) {
  test(`TC2 verifies REQ2: ${why} fails`, () => {
    const r = check(name);
    assert.notEqual(r.status, 0);
    assert.match(r.stdout + r.stderr, /failed/);
  });
}

test('TC2 verifies REQ2: an App id shared with another declaration fails, in its own scenario', () => {
  const r = check('second', 'duplicate');
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /failed/);
});
