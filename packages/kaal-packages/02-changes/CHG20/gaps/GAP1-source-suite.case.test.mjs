/*---
id: TC42
guid: c1020adb-3578-4c27-b3e1-b61746810a3b
verifies: [1be71777-762a-43e9-a615-b3b6b94b3d17]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { resultOf } from '../../../11-requirements/fixtures/shares.mjs';

const FOLDERS = ['10-intent', '11-requirements', '12-architecture', '13-source', '14-operations'];

// A source package that follows the structure, then one variation per rule.
function source(work, name, { omit = [], extra = [], manifest = {} } = {}) {
  const root = join(work, name);
  mkdirSync(root, { recursive: true });
  for (const folder of FOLDERS.filter(folder => !omit.includes(folder))) mkdirSync(join(root, folder));
  for (const file of ['AGENTS.md', 'README.md', 'LICENSE'].filter(file => !omit.includes(file))) writeFileSync(join(root, file), `# ${file}\n`);
  if (!omit.includes('package.json')) writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'source-fixture', version: '1.0.0', license: 'MIT', files: ['skills/'], kaal: {}, ...manifest }));
  for (const path of extra) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), 'x\n');
  }
  return root;
}

function rules(environment, root) {
  const run = environment.command('verify', 'source', root);
  return Object.fromEntries(resultOf(run).detail.rules.map(({ rule, status }) => [rule, status]));
}

const RULES = ['root-required', 'folders-required', 'no-unnamed-content', 'manifest-declared'];

test('TC42 verifies CHG20/GAP1: a source package that follows the structure passes every rule', context => {
  const environment = setup(context);
  const result = rules(environment, source(environment.work, 'following'));
  for (const rule of RULES) assert.equal(result[rule], 'PASS', rule);
});

test('TC42 verifies CHG20/GAP1: each rule fails on its own violation and the others stay PASS', context => {
  const environment = setup(context);
  const cases = {
    'root-required': source(environment.work, 'no-agents', { omit: ['AGENTS.md'] }),
    'folders-required': source(environment.work, 'no-architecture', { omit: ['12-architecture'] }),
    'no-unnamed-content': source(environment.work, 'scratch', { extra: ['scratch.txt'] }),
    'manifest-declared': source(environment.work, 'undeclared', { manifest: { kaal: undefined } }),
  };
  for (const [rule, root] of Object.entries(cases)) {
    const result = rules(environment, root);
    assert.equal(result[rule], 'FAIL', rule);
    for (const other of RULES.filter(name => name !== rule)) assert.equal(result[other], 'PASS', `${other} stays PASS when only ${rule} is violated`);
  }
});

test('TC42 verifies CHG20/GAP1: a closed folder holds only its named children', context => {
  const environment = setup(context);
  assert.equal(rules(environment, source(environment.work, 'closed', { extra: ['13-source/notes.txt'] }))['no-unnamed-content'], 'FAIL');
  assert.equal(rules(environment, source(environment.work, 'named', { extra: ['13-source/scripts/run.mjs'] }))['no-unnamed-content'], 'PASS');
});

test('TC42 verifies CHG20/GAP1: the verdict follows the declaration, not the code', context => {
  const environment = setup(context);
  const root = source(environment.work, 'declared', { omit: ['10-intent'] });
  assert.equal(rules(environment, root)['folders-required'], 'FAIL');
  const declaration = join(environment.work, 'structure.json');
  const canonical = JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', '..', '11-requirements', 'package-structure.json'), 'utf8'));
  canonical.folders.find(folder => folder.name === '10-intent').required = false;
  writeFileSync(declaration, JSON.stringify(canonical));
  const run = environment.command('verify', 'source', root, '--structure', declaration);
  assert.equal(Object.fromEntries(resultOf(run).detail.rules.map(({ rule, status }) => [rule, status]))['folders-required'], 'PASS', 'editing the declaration changes the verdict');
});

test('TC42 verifies CHG20/GAP1: a Skill folder at the package root is not in the structure, and a Case may sit anywhere', context => {
  const environment = setup(context);
  assert.equal(rules(environment, source(environment.work, 'root-skills', { extra: ['skills/demo/SKILL.md'] }))['no-unnamed-content'], 'FAIL');
  assert.equal(rules(environment, source(environment.work, 'beside', { extra: ['13-source/skills/demo/run.test.mjs'] }))['no-unnamed-content'], 'PASS');
});

test('TC42 verifies CHG20/GAP1: a missing directory is an ERROR execution, never PASS', context => {
  const environment = setup(context);
  const run = environment.command('verify', 'source', join(environment.work, 'does-not-exist'));
  assert.equal(run.status, 3);
  assert.equal(resultOf(run).execution, 'ERROR');
});
