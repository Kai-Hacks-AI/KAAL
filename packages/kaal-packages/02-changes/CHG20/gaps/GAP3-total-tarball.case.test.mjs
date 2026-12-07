/*---
id: TC44
guid: 94fb0f6b-de68-4716-bacc-645ccfc86c54
verifies: [e29f18fc-55b2-4229-b1f9-fea5a1af7b0f]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { resultOf } from '../../../11-requirements/fixtures/shares.mjs';

function fixture(work, name, { bin = 'skills/demo/scripts/cli.js', files = ['skills/'], selfTest = ['selftest'], exit = 0 } = {}) {
  const root = join(work, name);
  mkdirSync(join(root, 'skills', 'demo', 'scripts'), { recursive: true });
  writeFileSync(join(root, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(root, 'skills', 'demo', 'scripts', 'cli.js'), `#!/usr/bin/env node\nif (process.argv[2] === 'help') { console.log('usage: demo selftest'); process.exit(0); }\nprocess.exit(process.argv[2] === 'selftest' ? ${exit} : 0);\n`, { mode: 0o755 });
  mkdirSync(join(root, 'dist'));
  writeFileSync(join(root, 'dist', 'cli.js'), '#!/usr/bin/env node\nconsole.log("ok");\n', { mode: 0o755 });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'total-fixture', version: '1.0.0', license: 'MIT', bin: { demo: bin }, files, kaal: selfTest ? { selfTest } : {} }));
  writeFileSync(join(root, 'README.md'), '# Total fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  return root;
}

function total(environment, root) {
  const run = environment.command('verify', root, '--tool-tarball', environment.toolTarball);
  return Object.fromEntries(resultOf(run).detail.total.map(({ rule, status }) => [rule, status]));
}

test('TC44 verifies CHG20/GAP3: a package that follows the standard passes the total, self-test included', context => {
  const environment = setup(context);
  assert.deepEqual(total(environment, fixture(environment.work, 'following')), { 'tarball-matches-dist': 'PASS', 'tarball-standard': 'PASS', installs: 'PASS', help: 'PASS', 'self-test': 'PASS' });
});

test('TC44 verifies CHG20/GAP3: a command outside the Skill fails on the tarball, and a package without a passing self-test fails the self-test', context => {
  const environment = setup(context);
  assert.equal(total(environment, fixture(environment.work, 'bin-outside', { bin: 'dist/cli.js', files: ['skills/', 'dist/'] }))['tarball-standard'], 'FAIL');
  assert.equal(total(environment, fixture(environment.work, 'no-self-test', { selfTest: undefined }))['self-test'], 'FAIL', 'a package that declares no self-test');
  assert.equal(total(environment, fixture(environment.work, 'failing-self-test', { exit: 1 }))['self-test'], 'FAIL', 'a self-test that does not complete with exit 0');
});

test('TC44 verifies CHG20/GAP3: a package without a command has no help or self-test to run, and reads PASS as not applicable', context => {
  const environment = setup(context);
  const root = fixture(environment.work, 'guidance-only', { selfTest: undefined });
  const manifest = join(root, 'package.json');
  const { bin, ...rest } = JSON.parse(readFileSync(manifest, 'utf8'));
  writeFileSync(manifest, JSON.stringify(rest));
  const run = environment.command('verify', root, '--tool-tarball', environment.toolTarball);
  const rules = Object.fromEntries(resultOf(run).detail.total.map(entry => [entry.rule, entry]));
  for (const rule of ['help', 'self-test']) {
    assert.equal(rules[rule].status, 'PASS', rule);
    assert.equal(rules[rule].applicable, false, rule);
  }
});
