/*---
id: TC79
guid: 3004a833-6671-427f-834a-f8b4f1f7b05b
verifies: [43da9d64-af2f-4b67-9155-9f8b3f4ad618]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { json, nodeTarget, output, report } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';

const DEVELOPMENT = '# Development AGENTS.md: how to work on this package\n';
const CONSUMER = '# Consumer AGENTS.md: how to use this package\n';

// A package with a development AGENTS.md at its root and a consumer AGENTS.md in its source tree.
function packageWith(work: string, name: string, agents?: unknown) {
  const root = nodeTarget(work, name);
  const manifestPath = join(root, 'package.json');
  const manifest = json(manifestPath);
  writeFileSync(join(root, 'AGENTS.md'), DEVELOPMENT);
  mkdirSync(join(root, '13-source', 'agents'), { recursive: true });
  writeFileSync(join(root, '13-source', 'agents', 'AGENTS.md'), CONSUMER);
  writeFileSync(manifestPath, JSON.stringify({
    ...manifest,
    files: ['runtime/', 'AGENTS.md'],
    kaalBuild: { ...manifest.kaalBuild, ...(agents === undefined ? {} : { agents }) },
  }));
  return root;
}

test('TC79 verifies CHG31/GAP1: the declared consumer AGENTS.md is the delivered AGENTS.md, covered by the receipt', context => {
  const { work, command } = setup(context);
  const picked = output(command('pick', packageWith(work, 'agents-declared', { source: '13-source/agents/AGENTS.md' })));
  context.after(() => rmSync(dirname(picked.handoff), { recursive: true, force: true }));
  assert.equal(readFileSync(join(picked.dist, 'AGENTS.md'), 'utf8'), CONSUMER, 'the delivered AGENTS.md is the declared file, not the development file');
  assert.ok(picked.files.some((file: any) => file.path === 'AGENTS.md'), 'the receipt covers it');
  assert.deepEqual(picked.advisories ?? [], [], 'a declared AGENTS.md has no advisory');
});

test('TC79 verifies CHG31/GAP1: without the declaration the delivery is as before, with an advisory and no refusal', context => {
  const { work, command } = setup(context);
  const picked = output(command('pick', packageWith(work, 'agents-undeclared')));
  context.after(() => rmSync(dirname(picked.handoff), { recursive: true, force: true }));
  assert.equal(readFileSync(join(picked.dist, 'AGENTS.md'), 'utf8'), DEVELOPMENT, 'nothing is replaced when nothing is declared');
  assert.equal(picked.verdict, 'ready-to-pack', 'a legacy delivery is not refused');
  assert.ok(JSON.stringify(picked.advisories ?? []).includes('AGENTS.md'), 'the undeclared AGENTS.md is reported as an advisory');
});

test('TC79 verifies CHG31/GAP1: a missing source, a directory and a source outside the package yield no successful receipt', context => {
  const { work, command } = setup(context);
  for (const [name, source] of [['agents-missing', '13-source/agents/MISSING.md'], ['agents-directory', '13-source/agents'], ['agents-outside', '../outside/AGENTS.md']] as const) {
    const run = command('pick', packageWith(work, name, { source }));
    assert.notEqual(run.status, 0, `${name} is refused`);
    assert.equal(report(run.stdout)?.handoff, undefined, `${name} leaves no receipt`);
  }
});
