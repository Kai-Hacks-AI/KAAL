/*---
id: TC87
guid: 09857d97-8bc0-4806-afc8-c70be0b4b543
verifies: [3dc914e3-47bf-41bd-a5b1-cb07175c44e1]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

test('the manifest is not private', () => {
  assert.equal(manifest.private, undefined);
});

test('publishConfig makes the package public', () => {
  assert.equal(manifest.publishConfig?.access, 'public');
});

test('repository, homepage and bugs point at the repository and the package directory', () => {
  assert.equal(manifest.repository?.type, 'git');
  assert.match(manifest.repository?.url ?? '', /github\.com\/Kai-Hacks-AI\/KAAL(\.git)?$/);
  assert.equal(manifest.repository?.directory, 'packages/kaal-guides');
  assert.match(manifest.homepage ?? '', /^https:\/\/github\.com\/Kai-Hacks-AI\/KAAL\/tree\/main\/packages\/kaal-guides/);
  assert.match(manifest.bugs?.url ?? '', /^https:\/\/github\.com\/Kai-Hacks-AI\/KAAL\/issues/);
});

test('the name and the version are unchanged', () => {
  assert.equal(manifest.name, '@kaihacksai/kaal-guides');
  assert.equal(manifest.version, '0.0.1-rc.0');
});
