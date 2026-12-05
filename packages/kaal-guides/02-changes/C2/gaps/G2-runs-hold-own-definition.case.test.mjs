/*---
id: TC4
guid: dc98f9a3-1105-4b54-9171-6521fa8b1c42
verifies: [d7bb007c-4b15-4abd-9e30-ec9f837702a1]
---*/
import assert from 'node:assert/strict';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { packageRoot, readJson, walk } from '../../../11-requirements/fixtures/packed.mjs';

const definitionFile = join(packageRoot, 'skills/kaal-guides/evals/evals.json');

test('TC4 verifies C2-G2: every run points at its eval in the Skill\'s evals/evals.json and no rehearsal holds a copy of it', () => {
  const evals = readJson(definitionFile).evals;
  const files = walk(join(packageRoot, '20-learning/rehearsal'));
  const runs = files.filter(path => path.endsWith('/run.json'));
  assert.ok(runs.length > 0, 'the rehearsal evidence holds run records');

  for (const path of runs) {
    const { definition } = readJson(path);
    assert.ok(definition, `${path} points at its definition`);
    assert.equal(resolve(dirname(path), definition.file), definitionFile, `${path} points into the Skill's evals/evals.json`);
    assert.ok(evals.some(item => item.id === definition.id), `${path} names an eval that exists`);
  }

  const copies = files.filter(path => path.endsWith('.json')
    && evals.some(item => { try { return JSON.stringify(readJson(path)) === JSON.stringify(item); } catch { return false; } }));
  assert.deepEqual(copies, [], 'no rehearsal file is a copy of an eval definition');
});
