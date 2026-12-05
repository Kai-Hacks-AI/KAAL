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

const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?(\+[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?$/;
const content = path => walk(path).sort().map(file => `${relative(path, file)}\n${readFileSync(file).toString('hex')}`).join('\n');
const fingerprint = path => createHash('sha256').update(statSync(path).isDirectory() ? content(path) : readFileSync(path)).digest('hex');

test('TC4 verifies C2-G2: every run names its package version, the exact evaluated Skill, its eval and a definition that resolves inside that Skill, with no copy in the rehearsal', () => {
  const shipped = readJson(join(packageRoot, 'skills/kaal-guides/evals/evals.json')).evals;
  const files = walk(join(packageRoot, '20-learning/rehearsal'));
  const runs = files.filter(path => path.endsWith('/run.json'));
  assert.ok(runs.length > 0, 'the rehearsal evidence holds run records');
  const digests = new Map();

  for (const path of runs) {
    const run = readJson(path);
    assert.match(run.skill?.version ?? '', semver, `${path} records a package version`);
    assert.ok(run.skill.digest, `${path} records the digest of the evaluated Skill`);
    const retained = resolve(dirname(path), run.skill.input);
    const key = fingerprint(retained);
    assert.equal(digests.get(key) ?? run.skill.digest, run.skill.digest, `${path}: equal retained content, equal digest`);
    digests.set(key, run.skill.digest);
    assert.ok(run.definition?.file, `${path} names its definition file`);
    const definition = resolve(dirname(path), run.definition.file);
    const root = statSync(retained).isDirectory() ? retained : dirname(retained);
    assert.ok(!relative(root, definition).startsWith('..'), `${path} resolves its definition inside the retained Skill`);
    assert.ok(readJson(definition).evals.some(item => item.id === run.eval), `${path} names an eval that exists there`);
  }
  assert.equal(new Set(digests.values()).size, digests.size, 'different retained content, different digest');

  const copies = files.filter(path => path.endsWith('.json')
    && shipped.some(item => { try { return JSON.stringify(readJson(path)) === JSON.stringify(item); } catch { return false; } }));
  assert.deepEqual(copies, [], 'no rehearsal file is a copy of an eval definition');
});
