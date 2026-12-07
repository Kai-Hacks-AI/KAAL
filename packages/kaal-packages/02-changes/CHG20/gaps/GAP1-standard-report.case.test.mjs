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

function standard(context, command, root, ...options) {
  const run = command('pick', root, ...options);
  const report = JSON.parse(run.stdout);
  if (report.dist) context.after(() => rmSync(dirname(report.dist), { recursive: true, force: true }));
  assert.equal(report.verdict, 'ready-to-pack', 'reporting the standard does not change the verdict');
  return Object.fromEntries(report.standard.map(({ rule, status }) => [rule, status]));
}

const RULES = ['evals-kept', 'skill-holds-scripts', 'no-dist-shipped', 'kaal-declared', 'dependencies-ordinary', 'no-file-or-os-handling'];

test('TC42 verifies CHG20/GAP1: a package that follows the standard passes every rule', context => {
  const { work, command } = setup(context);
  const result = standard(context, command, fixture(work, 'following'));
  for (const rule of RULES) assert.equal(result[rule], 'PASS', rule);
});

test('TC42 verifies CHG20/GAP1: each rule fails on its own violation and the others stay PASS', context => {
  const { work, command } = setup(context);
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
    const result = standard(context, command, root);
    assert.equal(result[rule], 'FAIL', label);
    for (const other of RULES.filter(name => name !== rule && !(rule === 'skill-holds-scripts' && name === 'no-dist-shipped'))) {
      assert.equal(result[other], 'PASS', `${other} stays PASS when only ${rule} is violated`);
    }
  }
});

test('TC42 verifies CHG20/GAP1: the HOSTS package may handle files and the operating system', context => {
  const { work, command } = setup(context);
  const result = standard(context, command, fixture(work, 'hosts', { script: "import { readFileSync } from 'node:fs';\nconsole.log(process.platform, typeof readFileSync);\n", packageName: '@kaihacksai/kaal-hosts' }));
  assert.equal(result['no-file-or-os-handling'], 'PASS');
});

test('TC42 verifies CHG20/GAP1: the GUIDES verdict comes from the report handed in, and is UNKNOWN without usable evidence', context => {
  const { work, command } = setup(context);
  const root = fixture(work, 'guides');
  assert.equal(standard(context, command, root).guides, 'UNKNOWN', 'no report, no verdict');
  const results = { PASS: { execution: 'COMPLETED', outcome: 'PASS' }, FAIL: { execution: 'COMPLETED', outcome: 'FAIL' }, UNKNOWN: { execution: 'ERROR' } };
  for (const [expected, result] of Object.entries(results)) {
    const report = join(work, `guides-${expected}.json`);
    writeFileSync(report, JSON.stringify({ schema: 'kaal-shares/result@1', tool: 'kaal-guides', kind: 'deterministic', ...result }));
    assert.equal(standard(context, command, root, '--guides-report', report).guides, expected, `${JSON.stringify(result)}`);
  }
});
