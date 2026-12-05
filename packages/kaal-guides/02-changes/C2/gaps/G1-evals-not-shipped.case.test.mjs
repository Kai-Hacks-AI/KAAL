/*---
id: TC3
guid: 2beabc1c-f238-4276-9e32-a2490aa82664
verifies: [04969b16-f5ba-4edc-ab4b-278ea6425d1e]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { packAndUnpack, packageRoot, readJson } from '../../../11-requirements/fixtures/packed.mjs';

test('TC3 verifies C2-G1: the packed GUIDES Skill carries evals/evals.json and the files it names, byte for byte', context => {
  const { root } = packAndUnpack(context);
  const skill = 'skills/kaal-guides';
  const definition = readJson(join(packageRoot, skill, 'evals/evals.json'));
  const shipped = readJson(join(root, skill, 'evals/evals.json'));
  assert.deepEqual(shipped, definition);
  const named = definition.evals.flatMap(item => item.files ?? []);
  assert.ok(named.length > 0, 'the definition names at least one file');
  for (const file of named) {
    assert.deepEqual(readFileSync(join(root, skill, file)), readFileSync(join(packageRoot, skill, file)), file);
  }
});
