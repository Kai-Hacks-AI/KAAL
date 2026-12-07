/*---
id: TC42
guid: c1020adb-3578-4c27-b3e1-b61746810a3b
verifies: [1be71777-762a-43e9-a615-b3b6b94b3d17]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { resultOf } from '../../../11-requirements/fixtures/shares.mjs';

// A package that follows the standard, then one variation per rule.
function fixture(work, name, { files = ['skills/'], bin = 'skills/demo/scripts/cli.js', kaal = {}, dependencies, script = 'console.log("ok");\n', packageName = 'standard-fixture' } = {}) {
  const root = join(work, name);
  mkdirSync(join(root, 'skills', 'demo', 'scripts'), { recursive: true });
  writeFileSync(join(root, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(root, 'skills', 'demo', 'scripts', 'cli.js'), `#!/usr/bin/env node\n${script}`, { mode: 0o755 });
  mkdirSync(join(root, 'dist'));
  writeFileSync(join(root, 'dist', 'cli.js'), '#!/usr/bin/env node\nconsole.log("ok");\n', { mode: 0o755 });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: packageName, version: '1.0.0', license: 'MIT', bin: { demo: bin }, files,
    ...(kaal !== undefined && { kaal }), ...(dependencies && { dependencies }),
  }));
  writeFileSync(join(root, 'README.md'), '# Standard fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  return root;
}

function standard(environment, root, ...options) {
  const run = environment.command('verify', root, '--tool-tarball', environment.toolTarball, ...options);
  return Object.fromEntries(resultOf(run).detail.dist.map(({ rule, status }) => [rule, status]));
}

const RULES = ['evals-kept', 'skill-holds-scripts', 'no-dist-shipped', 'kaal-declared', 'dependencies-ordinary', 'no-file-or-os-handling'];

test('TC42 verifies CHG20/GAP1: `verify` reports a package that follows the standard passes every rule', context => {
  const environment = setup(context);
  const { work } = environment;
  const result = standard(environment, fixture(work, 'following'));
  for (const rule of RULES) assert.equal(result[rule], 'PASS', rule);
});

test('TC42 verifies CHG20/GAP1: each rule fails on its own violation and the others stay PASS', context => {
  const environment = setup(context);
  const { work } = environment;
  const cases = {
    'skill-holds-scripts': fixture(work, 'bin-outside', { files: ['skills/', 'dist/'], bin: 'dist/cli.js' }),
    'no-dist-shipped': fixture(work, 'ships-dist', { files: ['skills/', 'dist/'] }),
    'kaal-declared': fixture(work, 'undeclared', { kaal: undefined }),
    'dependencies-ordinary': fixture(work, 'file-spec', { dependencies: { 'a-library': 'file:./vendor/a-library.tgz' } }),
    'no-file-or-os-handling': fixture(work, 'reads-platform', { script: 'console.log(process.platform);\n' }),
  };
  for (const specifier of ['node:fs', 'fs', 'node:path', 'node:os', 'node:child_process']) {
    cases[`no-file-or-os-handling ${specifier}`] = fixture(work, `imports-${specifier.replace(':', '-')}`, { script: `import * as handled from '${specifier}';\nconsole.log(Object.keys(handled).length);\n` });
  }
  const evals = fixture(work, 'drops-evals', { files: ['skills/demo/SKILL.md', 'skills/demo/scripts/'] });
  mkdirSync(join(evals, 'skills', 'demo', 'evals'));
  writeFileSync(join(evals, 'skills', 'demo', 'evals', 'evals.json'), '{}\n');
  cases['evals-kept'] = evals;
  for (const [label, root] of Object.entries(cases)) {
    const rule = label.split(' ')[0];
    const result = standard(environment, root);
    assert.equal(result[rule], 'FAIL', label);
    for (const other of RULES.filter(name => name !== rule && !(rule === 'skill-holds-scripts' && name === 'no-dist-shipped'))) {
      assert.equal(result[other], 'PASS', `${other} stays PASS when only ${rule} is violated`);
    }
  }
});

test('TC42 verifies CHG20/GAP1: the HOSTS package may handle files and the operating system', context => {
  const environment = setup(context);
  const { work } = environment;
  const result = standard(environment, fixture(work, 'hosts', { script: "import { readFileSync } from 'node:fs';\nconsole.log(process.platform, typeof readFileSync);\n", packageName: '@kaihacksai/kaal-hosts' }));
  assert.equal(result['no-file-or-os-handling'], 'PASS');
});

function guidesOf(environment, root, report) {
  const run = environment.command('verify', root, '--tool-tarball', environment.toolTarball, ...(report ? ['--guides-report', report] : []));
  return resultOf(run).detail.dist.find(({ rule }) => rule === 'guides');
}

function judged(work, name, skills, { execution = 'COMPLETED', outcome = 'PASS' } = {}) {
  const report = join(work, `${name}.json`);
  writeFileSync(report, JSON.stringify({ schema: 'kaal-shares/result@1', tool: 'kaal-guides', kind: 'deterministic', execution, outcome, detail: { skills } }));
  return report;
}

test('TC42 verifies CHG20/GAP1: the GUIDES verdict counts only for the Skill content packaged, and is UNKNOWN without usable evidence', context => {
  const environment = setup(context);
  const { work } = environment;
  const root = fixture(work, 'guides');
  const bare = guidesOf(environment, root);
  assert.equal(bare.status, 'UNKNOWN', 'no report, no verdict');
  const [{ name, digest }] = bare.skills;
  assert.equal(guidesOf(environment, root, judged(work, 'pass', [{ name, digest, outcome: 'PASS' }])).status, 'PASS');
  assert.equal(guidesOf(environment, root, judged(work, 'fail', [{ name, digest, outcome: 'FAIL' }])).status, 'FAIL');
  assert.equal(guidesOf(environment, root, judged(work, 'stale', [{ name, digest: 'sha512-stale', outcome: 'PASS' }])).status, 'UNKNOWN', 'a PASS about other content is no evidence');
  assert.equal(guidesOf(environment, root, judged(work, 'unrelated', [{ name: 'other', digest, outcome: 'PASS' }])).status, 'UNKNOWN', 'a PASS about another Skill is no evidence');
  assert.equal(guidesOf(environment, root, judged(work, 'error', [{ name, digest, outcome: 'PASS' }], { execution: 'ERROR', outcome: undefined })).status, 'UNKNOWN', 'an ERROR result is no usable evidence');
});

test('TC42 verifies CHG20/GAP1: with several Skills every one must be named and PASS', context => {
  const environment = setup(context);
  const { work } = environment;
  const root = fixture(work, 'two-skills');
  mkdirSync(join(root, 'skills', 'second'), { recursive: true });
  writeFileSync(join(root, 'skills', 'second', 'SKILL.md'), '---\nname: second\ndescription: A second Skill.\n---\n\n# Second\n');
  const skills = guidesOf(environment, root).skills.map(({ name, digest }) => ({ name, digest, outcome: 'PASS' }));
  assert.equal(skills.length, 2);
  assert.equal(guidesOf(environment, root, judged(work, 'both', skills)).status, 'PASS');
  assert.equal(guidesOf(environment, root, judged(work, 'one', skills.slice(0, 1))).status, 'UNKNOWN', 'a Skill the report does not name');
  assert.equal(guidesOf(environment, root, judged(work, 'one-fails', [{ ...skills[0], outcome: 'FAIL' }, skills[1]])).status, 'FAIL');
});
