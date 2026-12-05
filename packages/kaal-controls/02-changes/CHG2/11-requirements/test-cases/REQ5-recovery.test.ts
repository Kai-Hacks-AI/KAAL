/*---
id: TC305
guid: 09e8daca-a9fe-4640-b5a2-eace1e6df903
verifies: [16721285-a11d-4d53-9f3b-1300c0677757]
---*/
// Target Case, RED until the DO delivers the move.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { change, repo, readJson, sha256 } from './support.ts';

test('REQ5: recovery', () => {
  const s = readJson(join(change, 'snapshot.json'));
  assert.ok(s?.tag, 'snapshot.json names the tag');
  const out = mkdtempSync(join(tmpdir(), 'kaal-controls-recover-'));
  const a = spawnSync('git', ['archive', '--format=tar', `${s.tag}:packages/kaal-controls`, '-o', join(out, 'legacy.tar')], { cwd: repo, encoding: 'utf8' });
  assert.equal(a.status, 0, 'the tag restores the legacy tree');
  const x = spawnSync('tar', ['-xf', join(out, 'legacy.tar'), '-C', out], { encoding: 'utf8' });
  assert.equal(x.status, 0, 'the archive extracts');
  for (const [path, digest] of Object.entries<string>(s.files)) assert.equal(sha256(join(out, path)), digest, `${path} is recovered`);
});
