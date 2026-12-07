/*---
id: TC44
guid: 94fb0f6b-de68-4716-bacc-645ccfc86c54
verifies: [e29f18fc-55b2-4229-b1f9-fea5a1af7b0f]
---*/
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { output, setup } from '../../../11-requirements/fixtures/pick-pack.mjs';
import { resultOf } from '../../../11-requirements/fixtures/shares.mjs';

// A distributable package, with or without Skills, then one variation per rule.
function fixture(work, name, { skills = ['demo'], files, bin, script = 'console.log("ok");\n', packageName = 'distribution-fixture', dependencies, extra = {}, selfCheck = true } = {}) {
  const root = join(work, name);
  mkdirSync(root, { recursive: true });
  for (const skill of skills) {
    mkdirSync(join(root, 'skills', skill, 'scripts'), { recursive: true });
    writeFileSync(join(root, 'skills', skill, 'SKILL.md'), `---\nname: ${skill}\ndescription: A demo Skill.\n---\n\n# ${skill}\n`);
    writeFileSync(join(root, 'skills', skill, 'scripts', 'cli.js'), `#!/usr/bin/env node\n${script}`, { mode: 0o755 });
  }
  writeFileSync(join(root, 'cli.js'), `#!/usr/bin/env node\n${script}`, { mode: 0o755 });
  mkdirSync(join(root, '13-source'));
  writeFileSync(join(root, '13-source', 'delivered.test.mjs'), "import { test } from 'node:test';\ntest('delivered intent', () => {});\n");
  writeFileSync(join(root, '13-source', 'development.test.mjs'), "import { test } from 'node:test';\ntest('development only', () => {});\n");
  writeFileSync(join(root, '13-source', 'cli.js'), `#!/usr/bin/env node\n${script}`, { mode: 0o755 });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: packageName, version: '1.0.0', license: 'MIT', kaal: selfCheck ? { selfCheck: { cases: ['13-source/delivered.test.mjs'], location: skills.length ? `skills/${skills[0]}/selfcheck` : 'selfcheck' } } : {}, bin: { demo: bin ?? (skills.length ? `skills/${skills[0]}/scripts/cli.js` : 'cli.js') },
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

const STATIC = ['manifest-complete', 'identity', 'no-development-content', 'bin-placement', 'single-skill', 'evals-kept', 'dependencies-ordinary', 'no-file-or-os-handling', 'self-check-shipped'];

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

// A stand-in for the location-based GUIDES verifier: it logs each location it is called with and answers by the verdicts file.
function verifier(work, name, verdicts) {
  const log = join(work, `${name}.log`);
  const command = join(work, `${name}.mjs`);
  writeFileSync(join(work, `${name}.verdicts.json`), JSON.stringify(verdicts));
  writeFileSync(command, `#!/usr/bin/env node
import { appendFileSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
const location = process.argv[2];
appendFileSync(${JSON.stringify(log)}, location + '\\n');
const verdict = JSON.parse(readFileSync(${JSON.stringify(join(work, `${name}.verdicts.json`))}, 'utf8'))[basename(location)] ?? 'PASS';
if (verdict === 'ERROR') { console.log(JSON.stringify({ schema: 'kaal-shares/result@1', tool: 'kaal-guides', kind: 'deterministic', execution: 'ERROR' })); process.exit(3); }
console.log(JSON.stringify({ schema: 'kaal-shares/result@1', tool: 'kaal-guides', kind: 'deterministic', execution: 'COMPLETED', outcome: verdict }));
process.exit(verdict === 'PASS' ? 0 : 1);
`, { mode: 0o755 });
  return { command, calls: () => (existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean) : []) };
}

function guidesOf(environment, subject, supplied) {
  return rules(environment, subject, ...(supplied ? ['--skill-verifier', supplied.command] : [])).guides;
}

test('TC44 verifies CHG20/GAP3: each prepared Skill is verified directly, fresh, in dist and in the archive', context => {
  const environment = setup(context);
  const { work } = environment;
  const { dist, archive } = distribute(context, environment, fixture(work, 'guides'));
  assert.equal(guidesOf(environment, dist).status, 'UNKNOWN', 'no verifier supplied, no verdict');
  const supplied = verifier(work, 'passes', {});
  assert.equal(guidesOf(environment, dist, supplied).status, 'PASS');
  assert.deepEqual(supplied.calls(), [join(dist, 'skills', 'demo')], 'it judged the Skill in dist, not a source copy');
  const again = verifier(work, 'archived', {});
  assert.equal(guidesOf(environment, archive(), again).status, 'PASS');
  const [location] = again.calls();
  assert.ok(location.endsWith(join('skills', 'demo')) && !location.startsWith(dist), 'it judged the Skill extracted from the archive, a fresh run');
});

test('TC44 verifies CHG20/GAP3: a failing verification fails, and an unavailable or ERROR verifier is UNKNOWN', context => {
  const environment = setup(context);
  const { work } = environment;
  const { dist } = distribute(context, environment, fixture(work, 'guides-outcomes'));
  assert.equal(guidesOf(environment, dist, verifier(work, 'fails', { demo: 'FAIL' })).status, 'FAIL');
  assert.equal(guidesOf(environment, dist, verifier(work, 'errors', { demo: 'ERROR' })).status, 'UNKNOWN');
  assert.equal(guidesOf(environment, dist, { command: join(work, 'missing-verifier') }).status, 'UNKNOWN', 'an unavailable verifier is no evidence');
});

test('TC44 verifies CHG20/GAP3: with several Skills every one is verified and must be PASS', context => {
  const environment = setup(context);
  const { work } = environment;
  const { dist } = distribute(context, environment, fixture(work, 'two-skills', { skills: ['demo', 'second'] }));
  const both = verifier(work, 'both', {});
  assert.equal(guidesOf(environment, dist, both).status, 'PASS');
  assert.equal(both.calls().length, 2, 'both Skills were verified');
  assert.equal(guidesOf(environment, dist, verifier(work, 'second-fails', { second: 'FAIL' })).status, 'FAIL');
});

test('TC44 verifies CHG20/GAP3: the self-check is shipped with the selected Cases only, and a package without one fails', context => {
  const environment = setup(context);
  const { work } = environment;
  const { dist, archive } = distribute(context, environment, fixture(work, 'with-self-check'));
  for (const subject of [dist, archive()]) {
    const result = rules(environment, subject);
    assert.equal(result['self-check-shipped'].status, 'PASS');
    assert.equal(result['no-development-content'].status, 'PASS', 'the selected Cases are permitted, the development-only Case is not shipped');
  }
  const leaked = fixture(work, 'leaks-development', { files: ['skills/', '13-source/development.test.mjs'] });
  assert.equal(rules(environment, distribute(context, environment, leaked).dist)['no-development-content'].status, 'FAIL', 'a development-only test ships');
  const none = rules(environment, distribute(context, environment, fixture(work, 'no-self-check', { selfCheck: false })).dist);
  assert.equal(none['self-check-shipped'].status, 'FAIL', 'no declared self-check is a failure, not an exemption');
});

test('TC44 verifies CHG20/GAP3: UNKNOWN is never a passing verdict', context => {
  const environment = setup(context);
  const { dist } = distribute(context, environment, fixture(environment.work, 'unknown-verdict'));
  const result = resultOf(environment.command('verify', 'dist', dist));
  assert.equal(result.detail.rules.find(({ rule }) => rule === 'guides').status, 'UNKNOWN', 'no verifier supplied');
  assert.equal(result.outcome, 'UNKNOWN');
});
