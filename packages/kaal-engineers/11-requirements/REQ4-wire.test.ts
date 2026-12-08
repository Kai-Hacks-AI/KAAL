/*---
id: TC433
guid: 59c6df9e-f60c-425e-880a-2e5b6441a5a9
verifies: [9db4e00d-8223-4040-a906-23aeef432ac9]
---*/
// Target Case, RED until the DO delivers the package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { file, run, tmp, workflows } from './support.ts';

test('REQ4: wire installs byte-identical and detects drift', () => {
  const src = file('src.yml', workflows.good);
  const dir = tmp();
  mkdirSync(join(dir, '.github'));
  const target = join(dir, '.github', 'w.yml');
  const w = run(['wire', src, target]);
  assert.equal(w.status, 0);
  assert.equal(readFileSync(target, 'utf8'), workflows.good);
  assert.equal(run(['wire', '--check', src, target]).status, 0);
  writeFileSync(target, workflows.good + '# hand edit\n');
  const drift = run(['wire', '--check', src, target]);
  assert.equal(drift.status, 1);
  assert.equal(readFileSync(target, 'utf8'), workflows.good + '# hand edit\n', 'check writes nothing');
  assert.equal(run(['wire', '/absent/src.yml', target]).status, 2);
  assert.equal(run(['wire']).status, 3);
  assert.ok(!existsSync(join(dir, '.git')), 'no Git state is created');
});
