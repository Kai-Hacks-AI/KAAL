/*---
id: TC44
guid: 94fb0f6b-de68-4716-bacc-645ccfc86c54
verifies: [e29f18fc-55b2-4229-b1f9-fea5a1af7b0f]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { output, setup } from '../../../11-requirements/fixtures/pick-pack.mjs';

function fixture(work, name, { bin = 'skills/demo/scripts/cli.js', files = ['skills/'] } = {}) {
  const root = join(work, name);
  mkdirSync(join(root, 'skills', 'demo', 'scripts'), { recursive: true });
  writeFileSync(join(root, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(root, 'skills', 'demo', 'scripts', 'cli.js'), '#!/usr/bin/env node\nconsole.log("ok");\n', { mode: 0o755 });
  mkdirSync(join(root, 'dist'));
  writeFileSync(join(root, 'dist', 'cli.js'), '#!/usr/bin/env node\nconsole.log("ok");\n', { mode: 0o755 });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'total-fixture', version: '1.0.0', license: 'MIT', bin: { demo: bin }, files, kaal: {} }));
  writeFileSync(join(root, 'README.md'), '# Total fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  return root;
}

function total(context, { work, command, toolTarball }, root) {
  const picked = command('pick', root);
  assert.equal(picked.status, 0, picked.stderr || picked.stdout);
  const receipt = JSON.parse(picked.stdout);
  context.after(() => rmSync(dirname(receipt.dist), { recursive: true, force: true }));
  const packed = output(command('pack', receipt.handoff, '--tool-tarball', toolTarball));
  return Object.fromEntries(packed.total.map(({ rule, status }) => [rule, status]));
}

test('TC44 verifies CHG20/GAP3: a package that follows the standard passes on the tarball too', context => {
  const environment = setup(context);
  const result = total(context, environment, fixture(environment.work, 'following'));
  assert.deepEqual(result, { 'tarball-matches-dist': 'PASS', 'tarball-standard': 'PASS' });
});

test('TC44 verifies CHG20/GAP3: a package whose command lies outside the Skill fails on the tarball, and Pack still produces it', context => {
  const environment = setup(context);
  const result = total(context, environment, fixture(environment.work, 'bin-outside', { bin: 'dist/cli.js', files: ['skills/', 'dist/'] }));
  assert.equal(result['tarball-matches-dist'], 'PASS');
  assert.equal(result['tarball-standard'], 'FAIL');
});
