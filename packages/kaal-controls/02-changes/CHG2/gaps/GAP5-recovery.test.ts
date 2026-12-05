/*---
id: TC405
guid: 64050ee4-638b-4379-8558-c8675a9de703
verifies: [91f28e79-4a35-4e13-a075-6c7fc3893ebc]
---*/
// Change Case: it lives in the Change, verifies the gap on its own fixture and dies with CHG2.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256 } from './support.ts';

test('GAP5 is closed', () => {
  const s = readJson(join(change, 'snapshot.json'));
  assert.ok(s?.tag, 'snapshot.json names the tag');
  const out = mkdtempSync(join(tmpdir(), 'kaal-controls-recover-'));
  const a = spawnSync('git', ['archive', '--format=tar', `${s.tag}:packages/kaal-controls`, '-o', join(out, 'legacy.tar')], { cwd: repo, encoding: 'utf8' });
  assert.equal(a.status, 0, 'the tag restores the legacy tree');
  const x = spawnSync('tar', ['-xf', join(out, 'legacy.tar'), '-C', out], { encoding: 'utf8' });
  assert.equal(x.status, 0, 'the archive extracts');
  for (const [path, digest] of Object.entries<string>(s.files)) assert.equal(sha256(join(out, path)), digest, `${path} is recovered`);
});
