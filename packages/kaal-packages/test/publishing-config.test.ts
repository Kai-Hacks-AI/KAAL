// Not a Case: this unit test of the published `./publishing-config` export verifies no requirement, gap or block of PACKAGES. It declares no `verifies`.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { readPublishingConfig } from '../13-source/skills/kaal-packages/scripts/publishing-config.ts';

function writePolicy(root, policy) {
  const directory = join(root, '.kaal', 'config');
  mkdirSync(directory, { recursive: true });
  const path = join(directory, 'publishing.json');
  writeFileSync(path, JSON.stringify(policy));
  return path;
}

test('publishing configuration resolves only against the requested consumer root', (context) => {
  const repository = mkdtempSync(join(tmpdir(), 'kaal-publishing-'));
  context.after(() => rmSync(repository, { recursive: true, force: true }));
  const engineering = join(repository, 'engineering');
  const rootPolicy = { registry: 'https://npm.example.org/', prereleaseDistTag: 'beta' };
  const engineeringPolicy = {
    registry: 'https://registry.npmjs.org/',
    prereleaseDistTag: 'next',
    github: {
      repository: 'example/engineering',
      releaseTagPattern: 'refs/tags/@example/*@*',
    },
  };
  writePolicy(repository, rootPolicy);
  const path = writePolicy(engineering, engineeringPolicy);

  assert.equal(readPublishingConfig(engineering).path, path);
  assert.deepEqual(readPublishingConfig(engineering).policy, engineeringPolicy);
  assert.deepEqual(readPublishingConfig(repository).policy, rootPolicy);
  rmSync(path);
  assert.throws(() => readPublishingConfig(engineering), { code: 'ENOENT' });
  assert.throws(() => readPublishingConfig(), /explicit consumer root/);
});
