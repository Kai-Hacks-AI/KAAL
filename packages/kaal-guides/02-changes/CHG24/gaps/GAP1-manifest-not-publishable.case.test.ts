/*---
id: TC86
guid: 4481b7c4-f353-47bc-af6e-13b24e666a28
verifies: [bf352368-a381-40e4-b284-9b00f89a64a8]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

test('GAP1: the manifest is not private', () => {
  assert.equal(manifest.private, undefined);
});

test('GAP1: publishConfig makes the package public', () => {
  assert.equal(manifest.publishConfig?.access, 'public');
});

test('GAP1: repository, homepage and bugs point at the repository and the package directory', () => {
  assert.equal(manifest.repository?.type, 'git');
  assert.match(manifest.repository?.url ?? '', /github\.com\/Kai-Hacks-AI\/KAAL(\.git)?$/);
  assert.equal(manifest.repository?.directory, 'packages/kaal-guides');
  assert.match(manifest.homepage ?? '', /^https:\/\/github\.com\/Kai-Hacks-AI\/KAAL\/tree\/main\/packages\/kaal-guides/);
  assert.match(manifest.bugs?.url ?? '', /^https:\/\/github\.com\/Kai-Hacks-AI\/KAAL\/issues/);
});

test('GAP1: the name and the version are unchanged', () => {
  assert.equal(manifest.name, '@kaihacksai/kaal-guides');
  assert.equal(manifest.version, '0.0.1-rc.0');
});
