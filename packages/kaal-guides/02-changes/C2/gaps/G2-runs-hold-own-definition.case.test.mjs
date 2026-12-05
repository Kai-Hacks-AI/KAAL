/*---
id: TC4
guid: dc98f9a3-1105-4b54-9171-6521fa8b1c42
verifies: [d7bb007c-4b15-4abd-9e30-ec9f837702a1]
---*/
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { test } from 'node:test';
import { packageRoot, readJson, walk } from '../../../11-requirements/fixtures/packed.mjs';

const definitionFile = join(packageRoot, 'skills/kaal-guides/evals/evals.json');
const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?(\+[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?$/;

test('TC4 verifies C2-G2: every run names the evaluated Skill version, digest, eval and definition, and no rehearsal holds a copy of an eval', () => {
  const current = readJson(definitionFile).evals;
  const currentVersion = readJson(join(packageRoot, 'package.json')).version;
  const files = walk(join(packageRoot, '20-learning/rehearsal'));
  const runs = files.filter(path => path.endsWith('/run.json'));
  assert.ok(runs.length > 0, 'the rehearsal evidence holds run records');

  for (const path of runs) {
    const run = readJson(path);
    assert.match(run.skill?.version ?? '', semver, `${path} records a SemVer Skill version`);
    const input = resolve(dirname(path), run.skill.input);
    const bytes = readFileSync(input);
    assert.equal(run.skill.digest, `sha512:${createHash('sha512').update(bytes).digest('hex')}`, `${path} digest matches the retained Skill`);
    assert.ok(run.definition?.file, `${path} names its definition file`);
    const definition = resolve(dirname(path), run.definition.file);
    const evals = run.skill.version === currentVersion ? current : readJson(definition).evals;
    if (run.skill.version === currentVersion) {
      assert.equal(definition, definitionFile, `${path} points into the Skill's evals/evals.json`);
    } else {
      const retained = statSync(input).isDirectory() ? input : dirname(input);
      assert.ok(!relative(retained, definition).startsWith('..'), `${path} resolves its definition inside the retained Skill`);
    }
    assert.ok(evals.some(item => item.id === run.eval), `${path} names an eval that exists`);
  }

  const copies = files.filter(path => path.endsWith('.json')
    && current.some(item => { try { return JSON.stringify(readJson(path)) === JSON.stringify(item); } catch { return false; } }));
  assert.deepEqual(copies, [], 'no rehearsal file is a copy of an eval definition');
});
