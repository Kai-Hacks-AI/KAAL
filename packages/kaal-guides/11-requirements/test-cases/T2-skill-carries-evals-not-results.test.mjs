/*---
id: T2
guid: 97c549b8-7696-4787-93cb-4cd09214dfaa
verifies: [c91bdff3-ce1b-4f52-8f6e-0f1cd4f23776]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url).pathname;
const skill = 'skills/kaal-guides';

test('T2 verifies REQ2: the packed Skill carries its evaluation definition and the files it names, and no run evidence', () => {
  const pack = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8' });
  assert.equal(pack.status, 0, pack.stderr);
  const packed = new Set(JSON.parse(pack.stdout)[0].files.map(file => file.path));

  const definition = join(root, skill, 'evals/evals.json');
  assert.ok(existsSync(definition), 'the Skill defines its evals in source');
  assert.ok(packed.has(`${skill}/evals/evals.json`), 'evals/evals.json is in the tarball');
  const named = JSON.parse(readFileSync(definition, 'utf8')).evals.flatMap(item => item.files ?? []);
  assert.ok(named.length > 0, 'the definition names at least one file');
  for (const file of named) assert.ok(packed.has(`${skill}/${file}`), `${file} is in the tarball`);

  const evidence = /(^|\/)(run|grading|timing|benchmark)\.json$/;
  const leaked = [...packed].filter(path => path.startsWith('skills/') && path !== `${skill}/evals/evals.json` && evidence.test(path));
  assert.deepEqual(leaked, [], 'no run evidence inside a shipped Skill');
});
