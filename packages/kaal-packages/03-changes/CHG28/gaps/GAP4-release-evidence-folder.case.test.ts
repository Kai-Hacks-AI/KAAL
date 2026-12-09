/*---
id: TC71
guid: 0c5e7e87-2873-488d-8f1f-91c7e534661b
verifies: [697953b9-185e-4cc3-9692-788e33951d5f]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { setup } from '../../../11-requirements/fixtures/source.ts';

const standard = fileURLToPath(new URL('../../../13-source/skills/kaal-packages/references/package-standard.md', import.meta.url));

test('TC71 verifies CHG28/GAP4: the package standard names the release folder and its three files', () => {
  const text = readFileSync(standard, 'utf8');
  for (const needle of ['14-operations/releases/', 'authorization.json', 'receipt.json', 'confirm.json']) assert.ok(text.includes(needle), `the standard names ${needle}`);
});

test('TC71 verifies CHG28/GAP4: Pick refuses a package that would ship its release evidence, and names the file', context => {
  const { work, command } = setup(context);
  const root = join(work, 'ships-evidence');
  mkdirSync(join(root, '14-operations', 'releases', '1.0.0'), { recursive: true });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'evidence-fixture', version: '1.0.0', license: 'MIT', files: ['index.js', '14-operations/'] }));
  writeFileSync(join(root, 'README.md'), '# Fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  writeFileSync(join(root, 'index.js'), 'console.log("fixture");\n');
  writeFileSync(join(root, '14-operations', 'releases', '1.0.0', 'receipt.json'), '{}');
  const run = command('pick', root);
  assert.notEqual(run.status, 0);
  assert.match(run.stdout + run.stderr, /14-operations\/releases\/1\.0\.0\/receipt\.json/);
  assert.doesNotMatch(run.stdout, /"handoff"/);
});
