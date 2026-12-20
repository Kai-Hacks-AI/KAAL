/*---
id: TC84
guid: ba5a0232-6083-4f10-ae08-dddf2a1a1f4c
verifies: [508b9be3-c018-4fe7-a819-f92ac4117f06]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = new URL('../', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

test('REQ32: the manifest is not private', () => {
  assert.equal(manifest.private, undefined);
});

test('REQ32: publishConfig makes the package public', () => {
  assert.equal(manifest.publishConfig?.access, 'public');
});

test('REQ32: repository, homepage and bugs point at the repository and the package directory', () => {
  assert.equal(manifest.repository?.type, 'git');
  assert.match(manifest.repository?.url ?? '', /github\.com\/Kai-Hacks-AI\/KAAL(\.git)?$/);
  assert.equal(manifest.repository?.directory, 'packages/kaal-packages');
  assert.match(manifest.homepage ?? '', /^https:\/\/github\.com\/Kai-Hacks-AI\/KAAL\/tree\/main\/packages\/kaal-packages/);
  assert.match(manifest.bugs?.url ?? '', /^https:\/\/github\.com\/Kai-Hacks-AI\/KAAL\/issues/);
});

test('REQ32: the name and the version are unchanged', () => {
  assert.equal(manifest.name, '@kaihacksai/kaal-packages');
  assert.equal(manifest.version, '0.0.1-rc.0');
});
