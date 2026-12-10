/*---
id: TC72
guid: cd696f19-b05f-44e5-817c-37796fe1e5be
verifies: [4cf11cb3-293b-47d9-9134-db677ca6f7d0]
---*/
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { setup } from '../../../11-requirements/fixtures/source.ts';

const runFromCheckout = fileURLToPath(new URL('../../../14-operations/run-from-checkout.md', import.meta.url));

export function packageFolder(work: string, name: string, license: boolean): string {
  const root = join(work, name);
  mkdirSync(root, { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: `${name}-fixture`, version: '1.0.0', license: 'MIT', files: ['index.js'] }));
  writeFileSync(join(root, 'README.md'), '# Fixture\n');
  if (license) writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(root, 'index.js'), 'console.log("fixture");\n');
  return root;
}

const fingerprint = (root: string): string =>
  createHash('sha256').update(readdirSync(root, { recursive: true }).sort().map(path => `${path}\n`).join('')).digest('hex');

test('TC72 verifies CHG29/GAP1: verify package source judges the folder it is given, one verdict per call, and names the folder', context => {
  const { work, command } = setup(context);
  const good = packageFolder(work, 'alpha', true);
  const bad = packageFolder(work, 'beta', false);
  const pass = command('verify', 'package', 'source', good);
  const fail = command('verify', 'package', 'source', bad);
  assert.equal(pass.status, 0, pass.stdout + pass.stderr);
  assert.equal(fail.status, 1, fail.stdout + fail.stderr);
  assert.match(pass.stdout, /alpha/);
  assert.match(fail.stdout, /beta/);
  assert.doesNotMatch(pass.stdout, /beta/, 'a call knows only its own folder');
});

test('TC72 verifies CHG29/GAP1: verifying a source delivers nothing and leaves the folder as it was', context => {
  const { work, command } = setup(context);
  const good = packageFolder(work, 'gamma', true);
  const before = fingerprint(good);
  const run = command('verify', 'package', 'source', good);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.equal(fingerprint(good), before, 'the folder is unchanged');
  assert.equal(existsSync(join(good, 'dist')), false, 'no dist is left behind');
  assert.doesNotMatch(run.stdout, /"handoff"|tarball|receipt/i, 'no handoff, tarball or receipt');
});

test('TC72 verifies CHG29/GAP1: the operations document states the rows for a consumer and names no package', () => {
  const text = readFileSync(runFromCheckout, 'utf8');
  for (const needle of ['verify package source', 'verify package artifact', 'once per target', 'tool tarball']) assert.ok(text.includes(needle), `the document names: ${needle}`);
  assert.doesNotMatch(text, /kaal-(hosts|shares|guides|boots)/i, 'no package is named as a target');
});
