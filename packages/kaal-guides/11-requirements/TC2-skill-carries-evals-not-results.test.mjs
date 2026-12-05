/*---
id: TC2
guid: 97c549b8-7696-4787-93cb-4cd09214dfaa
verifies: [c91bdff3-ce1b-4f52-8f6e-0f1cd4f23776]
---*/
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { test } from 'node:test';
import { packageRoot, packAndUnpack, readJson, walk } from './fixtures/packed.mjs';

const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');

test('TC2 verifies REQ2: every packed Skill carries its evaluation definition, and none carries the recorded rehearsal evidence', context => {
  const { root, files } = packAndUnpack(context);

  const skills = [...new Set(files.filter(path => path.startsWith('skills/')).map(path => path.split('/')[1]))];
  assert.ok(skills.length > 0, 'the artifact ships a Skill');
  for (const name of skills) {
    const source = join(packageRoot, 'skills', name, 'evals/evals.json');
    if (!existsSync(source)) continue;
    const shipped = join(root, 'skills', name, 'evals/evals.json');
    assert.ok(existsSync(shipped), `${name} ships evals/evals.json`);
    for (const file of readJson(shipped).evals.flatMap(item => item.files ?? [])) {
      const inside = !isAbsolute(file) && !relative(join(root, 'skills', name), resolve(root, 'skills', name, file)).startsWith('..');
      assert.ok(inside, `${name}: ${file} is relative and inside the Skill`);
      assert.ok(existsSync(join(root, 'skills', name, file)), `${name} ships ${file}`);
    }
  }

  // The recorded rehearsal evidence is the actual files under the repository's learnings, in the
  // LEARNS place `20-learnings` and in the legacy `20-learning`. A run's own retained copy of the
  // evaluated Skill may legitimately equal a shipped file, so it is not counted as evidence.
  const places = ['20-learnings', '20-learning'].map(name => join(packageRoot, name)).filter(existsSync);
  const evidence = places.flatMap(walk);
  const retained = evidence.filter(path => path.endsWith('/run.json'))
    .map(path => resolve(dirname(path), readJson(path).skill.input));
  const recorded = evidence.filter(path => !retained.some(input => path === input || path.startsWith(`${input}/`)));
  assert.ok(recorded.length > 0, 'the rehearsal evidence exists in source');
  const recordedDigests = new Set(recorded.map(digest));
  const leaked = files.filter(path => path.startsWith('20-learning') || recordedDigests.has(digest(join(root, path))));
  assert.deepEqual(leaked, [], 'no recorded rehearsal evidence in the artifact');
});
