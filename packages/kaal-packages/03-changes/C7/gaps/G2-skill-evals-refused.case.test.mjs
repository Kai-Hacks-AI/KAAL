/*---
id: TC13
guid: d9958881-fe94-4afb-94cd-64f710dc351a
verifies: [75ba8d9a-fe8d-4e9b-a052-2a4cd6875dc1]
---*/
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { skillTarget } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { setup } from '../../../11-requirements/fixtures/source.mjs';

test('TC13 verifies C7-G2: a Skill with evals/ picks as ready-to-pack and ships its evaluation definitions', context => {
  const { work, command } = setup(context);
  const result = command('pick', skillTarget(work, 'evals-skill'));
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const receipt = JSON.parse(result.stdout);
  context.after(() => rmSync(join(receipt.dist, '..'), { recursive: true, force: true }));
  assert.equal(receipt.verdict, 'ready-to-pack');
  const paths = receipt.files.map(file => file.path);
  assert.ok(paths.includes('skills/demo/evals/evals.json'));
  assert.ok(paths.includes('skills/demo/evals/files/input.txt'));
});
