import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { readPublishingConfig } from '../skills/kaal-packages/scripts/publishing-config.mjs';

function writePolicy(root, repository) {
  const directory = join(root, '.kaal', 'config');
  mkdirSync(directory, { recursive: true });
  const path = join(directory, 'publishing.json');
  writeFileSync(path, JSON.stringify({
    repository,
    registry: 'https://registry.npmjs.org/',
    releaseTagPattern: 'refs/tags/@example/*@*',
    prereleaseDistTag: 'next',
  }));
  return path;
}

test('publishing configuration resolves only against the requested consumer root', (context) => {
  const repository = mkdtempSync(join(tmpdir(), 'kaal-publishing-'));
  context.after(() => rmSync(repository, { recursive: true, force: true }));
  const engineering = join(repository, 'engineering');
  writePolicy(repository, 'example/repository');
  const path = writePolicy(engineering, 'example/engineering');

  assert.equal(readPublishingConfig(engineering).path, path);
  assert.equal(readPublishingConfig(engineering).policy.repository, 'example/engineering');
  assert.equal(readPublishingConfig(repository).policy.repository, 'example/repository');
  rmSync(path);
  assert.throws(() => readPublishingConfig(engineering), { code: 'ENOENT' });
  assert.throws(() => readPublishingConfig(), /explicit consumer root/);
});
