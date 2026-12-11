/*---
id: TC61
guid: 4a92c6e8-1d3b-47f0-9e85-b0c7d1a2f354
verifies: [9e4d2a77-0c5b-4b86-a1f3-d58b7c06e2a9]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.ts';

let shares: any;
try {
  shares = await import('@kaihacksai/kaal-shares');
} catch {
  shares = undefined;
}

function smallPackage(root: string) {
  mkdirSync(root, { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'result-fixture', version: '1.0.0', license: 'MIT', bin: { 'result-fixture': 'index.js' }, files: ['index.js'] }));
  writeFileSync(join(root, 'README.md'), '# Fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(root, 'index.js'), '#!/usr/bin/env node\nconsole.log("fixture ran");\n', { mode: 0o755 });
}

test('TC61 verifies CHG26/GAP2: Pick and Pack print one conforming result and keep their report in detail.report', { skip: !shares }, context => {
  const { work, command, toolTarball } = setup(context);
  const source = join(work, 'result-source');
  smallPackage(source);

  const picked = command('pick', source);
  const pickLines = picked.stdout.trim().split('\n');
  assert.equal(pickLines.length, 1, 'stdout holds the result and nothing else');
  const pick = JSON.parse(pickLines[0]);
  assert.deepEqual(shares.problemsOf(pick), []);
  assert.equal(picked.status, shares.exitCodeOf(pick));
  assert.equal(picked.status, 0, picked.stderr);
  assert.equal(typeof pick.detail.report.handoff, 'string', 'the previous Pick report, unchanged, is in detail.report');

  const packed = command('pack', pick.detail.report.handoff, '--tool-tarball', toolTarball);
  assert.equal(packed.stdout.trim().split('\n').length, 1, 'stdout holds the result and nothing else');
  const pack = JSON.parse(packed.stdout.trim());
  assert.deepEqual(shares.problemsOf(pack), []);
  assert.equal(packed.status, shares.exitCodeOf(pack));
  assert.equal(packed.status, 0, packed.stderr);
  assert.equal(typeof pack.detail.report.tarball, 'string', 'the previous Pack report, unchanged, is in detail.report');
});

test('TC61 verifies CHG26/GAP2: a package that is not ready-to-pack is a finding in the result, with the same exit code semantics', { skip: !shares }, context => {
  const { work, command } = setup(context);
  const source = join(work, 'broken-source');
  mkdirSync(source);
  writeFileSync(join(source, 'package.json'), JSON.stringify({ name: 'broken', version: '1.0.0' }));
  const run = command('pick', source);
  const result = JSON.parse(run.stdout.trim().split('\n').pop() ?? '');
  assert.deepEqual(shares.problemsOf(result), []);
  assert.equal(result.outcome, 'FAIL', 'needs-fix is a finding, not an execution error');
  assert.equal(run.status, shares.exitCodeOf(result));
  assert.equal(run.status, 1);
});
