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
import { resultOf } from '../../../11-requirements/fixtures/shares.mjs';

// A distributable package, with or without Skills, then one variation per rule.
function fixture(work, name, { skills = ['demo'], files, bin, script = 'console.log("ok");\n', packageName = 'distribution-fixture', dependencies, extra = {} } = {}) {
  const root = join(work, name);
  mkdirSync(root, { recursive: true });
  for (const skill of skills) {
    mkdirSync(join(root, 'skills', skill, 'scripts'), { recursive: true });
    writeFileSync(join(root, 'skills', skill, 'SKILL.md'), `---\nname: ${skill}\ndescription: A demo Skill.\n---\n\n# ${skill}\n`);
    writeFileSync(join(root, 'skills', skill, 'scripts', 'cli.js'), `#!/usr/bin/env node\n${script}`, { mode: 0o755 });
  }
  writeFileSync(join(root, 'cli.js'), `#!/usr/bin/env node\n${script}`, { mode: 0o755 });
  mkdirSync(join(root, '13-source'));
  writeFileSync(join(root, '13-source', 'cli.js'), `#!/usr/bin/env node\n${script}`, { mode: 0o755 });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: packageName, version: '1.0.0', license: 'MIT', kaal: {}, bin: { demo: bin ?? (skills.length ? `skills/${skills[0]}/scripts/cli.js` : 'cli.js') },
    files: files ?? [skills.length ? 'skills/' : 'cli.js'], ...(dependencies && { dependencies }), ...extra,
  }));
  writeFileSync(join(root, 'README.md'), '# Distribution fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  return root;
}

// Picks the package, and returns the prepared dist and, packed, the archive.
function distribute(context, environment, root) {
  const picked = environment.command('pick', root, ...[]);
  assert.equal(picked.status, 0, picked.stderr || picked.stdout);
  const receipt = JSON.parse(picked.stdout);
  context.after(() => rmSync(dirname(receipt.dist), { recursive: true, force: true }));
  return { receipt, dist: receipt.dist, archive: () => output(environment.command('pack', receipt.handoff, '--tool-tarball', environment.toolTarball)).tarball };
}

function rules(environment, subject, ...options) {
  const run = environment.command('verify', 'dist', subject, ...options);
  return Object.fromEntries(resultOf(run).detail.rules.map(entry => [entry.rule, entry]));
}

const STATIC = ['manifest-complete', 'identity', 'no-development-content', 'bin-placement', 'single-skill', 'evals-kept', 'dependencies-ordinary', 'no-file-or-os-handling'];

test('TC44 verifies CHG20/GAP3: a distribution that follows the rules passes every rule, as prepared dist and as archive', context => {
  const environment = setup(context);
  const { dist, archive } = distribute(context, environment, fixture(environment.work, 'following'));
  for (const subject of [dist, archive()]) {
    const result = rules(environment, subject);
    for (const rule of STATIC) assert.equal(result[rule].status, 'PASS', rule);
  }
});

test('TC44 verifies CHG20/GAP3: each rule fails on its own violation', context => {
  const environment = setup(context);
  const { work } = environment;
  const cases = {
    'bin-placement': fixture(work, 'bin-outside', { files: ['skills/', 'cli.js'], bin: 'cli.js' }),
    'no-development-content': fixture(work, 'ships-source', { files: ['skills/', '13-source/'] }),
    'dependencies-ordinary': fixture(work, 'file-spec', { dependencies: { 'a-library': 'file:./vendor/a-library.tgz' } }),
    'no-file-or-os-handling': fixture(work, 'reads-platform', { script: 'console.log(process.platform);\n' }),
  };
  for (const specifier of ['node:fs', 'fs', 'node:path', 'node:os', 'node:child_process']) {
    cases[`no-file-or-os-handling ${specifier}`] = fixture(work, `imports-${specifier.replace(':', '-')}`, { script: `import * as handled from '${specifier}';\nconsole.log(Object.keys(handled).length);\n` });
  }
  for (const [label, root] of Object.entries(cases)) {
    const rule = label.split(' ')[0];
    assert.equal(rules(environment, distribute(context, environment, root).dist)[rule].status, 'FAIL', label);
  }
  const hosts = fixture(work, 'hosts', { script: "import { readFileSync } from 'node:fs';\nconsole.log(typeof readFileSync);\n", packageName: '@kaihacksai/kaal-hosts' });
  assert.equal(rules(environment, distribute(context, environment, hosts).dist)['no-file-or-os-handling'].status, 'PASS', 'HOSTS may handle files and the operating system');
});

test('TC44 verifies CHG20/GAP3: the placement of the bin depends on whether Skills exist, and evals must be kept', context => {
  const environment = setup(context);
  const { work } = environment;
  const none = rules(environment, distribute(context, environment, fixture(work, 'no-skills', { skills: [] })).dist);
  assert.equal(none['bin-placement'].status, 'PASS', 'no Skill: the bin lies at package level');
  assert.equal(none.guides.applicable, false, 'no Skill: GUIDES evidence does not apply');
  const evals = fixture(work, 'drops-evals');
  mkdirSync(join(evals, 'skills', 'demo', 'evals'));
  writeFileSync(join(evals, 'skills', 'demo', 'evals', 'evals.json'), '{}\n');
  const trimmed = JSON.parse(JSON.stringify({ files: ['skills/demo/SKILL.md', 'skills/demo/scripts/'] }));
  writeFileSync(join(evals, 'package.json'), JSON.stringify({ name: 'drops-evals', version: '1.0.0', license: 'MIT', kaal: {}, bin: { demo: 'skills/demo/scripts/cli.js' }, ...trimmed }));
  assert.equal(rules(environment, distribute(context, environment, evals).dist)['evals-kept'].status, 'FAIL');
});

function guidesOf(environment, subject, report) {
  return rules(environment, subject, ...(report ? ['--guides-report', report] : [])).guides;
}

function judged(work, name, skills, { execution = 'COMPLETED', outcome = 'PASS' } = {}) {
  const report = join(work, `${name}.json`);
  writeFileSync(report, JSON.stringify({ schema: 'kaal-shares/result@1', tool: 'kaal-guides', kind: 'deterministic', execution, outcome, detail: { skills } }));
  return report;
}

test('TC44 verifies CHG20/GAP3: the GUIDES verdict counts only for the Skill content packaged, and is UNKNOWN without usable evidence', context => {
  const environment = setup(context);
  const { work } = environment;
  const { dist } = distribute(context, environment, fixture(work, 'guides'));
  const bare = guidesOf(environment, dist);
  assert.equal(bare.status, 'UNKNOWN', 'no report, no verdict');
  const [{ name, digest }] = bare.skills;
  assert.equal(guidesOf(environment, dist, judged(work, 'pass', [{ name, digest, outcome: 'PASS' }])).status, 'PASS');
  assert.equal(guidesOf(environment, dist, judged(work, 'fail', [{ name, digest, outcome: 'FAIL' }])).status, 'FAIL');
  assert.equal(guidesOf(environment, dist, judged(work, 'stale', [{ name, digest: 'sha512-stale', outcome: 'PASS' }])).status, 'UNKNOWN', 'a PASS about other content is no evidence');
  assert.equal(guidesOf(environment, dist, judged(work, 'unrelated', [{ name: 'other', digest, outcome: 'PASS' }])).status, 'UNKNOWN', 'a PASS about another Skill is no evidence');
  assert.equal(guidesOf(environment, dist, judged(work, 'error', [{ name, digest, outcome: 'PASS' }], { execution: 'ERROR', outcome: undefined })).status, 'UNKNOWN', 'an ERROR result is no usable evidence');
});

test('TC44 verifies CHG20/GAP3: with several Skills every one must be named and PASS', context => {
  const environment = setup(context);
  const { work } = environment;
  const { dist } = distribute(context, environment, fixture(work, 'two-skills', { skills: ['demo', 'second'] }));
  const skills = guidesOf(environment, dist).skills.map(({ name, digest }) => ({ name, digest, outcome: 'PASS' }));
  assert.equal(skills.length, 2);
  assert.equal(guidesOf(environment, dist, judged(work, 'both', skills)).status, 'PASS');
  assert.equal(guidesOf(environment, dist, judged(work, 'one', skills.slice(0, 1))).status, 'UNKNOWN', 'a Skill the report does not name');
  assert.equal(guidesOf(environment, dist, judged(work, 'one-fails', [{ ...skills[0], outcome: 'FAIL' }, skills[1]])).status, 'FAIL');
});

test('TC44 verifies CHG20/GAP3: the self-check is UNKNOWN until a package declares one and the subject is an installed archive', context => {
  const environment = setup(context);
  const { dist, archive } = distribute(context, environment, fixture(environment.work, 'no-self-check'));
  assert.equal(rules(environment, dist)['self-check'].status, 'UNKNOWN', 'a prepared dist is not installed');
  assert.equal(rules(environment, archive())['self-check'].status, 'UNKNOWN', 'no declared self-check is never PASS');
});
