/*---
id: TC39
guid: df3b4475-b5d4-4f93-adae-92bb8084dfdc
verifies: [eca26da7-069d-4d17-a6ad-78bb24aa7f67]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { report } from '../../../11-requirements/fixtures/pick-pack.ts';

function skill(root, name) {
  mkdirSync(join(root, 'skills', name, 'scripts'), { recursive: true });
  writeFileSync(join(root, 'skills', name, 'SKILL.md'), `---\nname: ${name}\ndescription: A demo Skill.\n---\n\n# Demo\n`);
  writeFileSync(join(root, 'skills', name, 'scripts', 'cli.js'), '#!/usr/bin/env node\nconsole.log("in the skill");\n', { mode: 0o755 });
}

function fixture(work, name, { skills, outside, bin = 'skills/one/scripts/cli.js' }) {
  const root = join(work, name);
  mkdirSync(root, { recursive: true });
  for (const each of skills) skill(root, each);
  if (outside) writeFileSync(join(root, outside), 'export {};\n');
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'distribution-fixture',
    version: '1.0.0',
    license: 'MIT',
    bin: { 'distribution-fixture': bin },
    files: ['skills/', 'AGENTS.md', ...(outside ? [outside] : [])],
  }));
  writeFileSync(join(root, 'README.md'), '# Distribution fixture\n');
  writeFileSync(join(root, 'AGENTS.md'), '# Guidance for agents\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  return root;
}

function pick(command, context, root) {
  const run = command('pick', root);
  assert.equal(run.status, 0, run.stderr || run.stdout);
  const picked = report(run.stdout);
  context.after(() => rmSync(dirname(picked.dist), { recursive: true, force: true }));
  return picked;
}

test('TC39 verifies CHG19/GAP1: Pick names the content a single-Skill package keeps outside its Skill, and the verdict does not change', context => {
  const { work, command } = setup(context);
  const report = pick(command, context, fixture(work, 'outside', { skills: ['one'], outside: 'index.js' }));
  assert.deepEqual(report.distribution?.outside, ['index.js'], 'the path outside the Skill is named');
  assert.equal(report.verdict, 'ready-to-pack', 'reporting does not turn the package back');
});

test('TC39 verifies CHG19/GAP1: a single-Skill package that keeps everything in its Skill lists nothing outside, and a package with two Skills is not judged', context => {
  const { work, command } = setup(context);
  const inside = pick(command, context, fixture(work, 'inside', { skills: ['one'] }));
  assert.deepEqual(inside.distribution?.outside, [], 'nothing lies outside the Skill, and the package-root AGENTS.md is essential metadata');
  const several = pick(command, context, fixture(work, 'several', { skills: ['one', 'two'], outside: 'shared.js' }));
  assert.equal(several.distribution, undefined, 'a package with several Skills is not judged');
});
