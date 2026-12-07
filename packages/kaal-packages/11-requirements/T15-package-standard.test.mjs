/*---
id: TC45
guid: c70fa70b-2bfa-4352-911e-4bf9c99278d9
verifies: [5e1afb9c-4442-41bc-8b29-1a5d5d9dc99d]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from './fixtures/pick-pack.mjs';
import { resultOf } from './fixtures/shares.mjs';

// The package standard, checked by `kaal-packages verify` against a package directory. KAAL_PACKAGE_DIR names the directory to challenge
// (the optional KAAL_GUIDES_REPORT hands over the GUIDES result). Without it the Case checks a package of its own that follows the standard.
function following(work) {
  const root = join(work, 'following');
  mkdirSync(join(root, 'skills', 'demo', 'scripts'), { recursive: true });
  writeFileSync(join(root, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(root, 'skills', 'demo', 'scripts', 'cli.js'), '#!/usr/bin/env node\nif (process.argv[2] === "help") console.log("usage: demo selftest");\n', { mode: 0o755 });
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    name: 'standard-target-fixture', version: '1.0.0', license: 'MIT', bin: { demo: 'skills/demo/scripts/cli.js' }, files: ['skills/'], kaal: { selfTest: ['selftest'] },
  }));
  writeFileSync(join(root, 'README.md'), '# Standard target fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  return root;
}

test('TC45 verifies REQ18: the package standard holds in both dimensions, the content of dist and the total', context => {
  const environment = setup(context);
  const challenged = process.env.KAAL_PACKAGE_DIR;
  const root = challenged ?? following(environment.work);
  const verify = (...options) => environment.command('verify', root, '--tool-tarball', environment.toolTarball, ...options);
  let guides = process.env.KAAL_GUIDES_REPORT;
  if (!challenged) {
    const [{ name, digest }] = resultOf(verify()).detail.dist.find(({ rule }) => rule === 'guides').skills;
    guides = join(environment.work, 'guides.json');
    writeFileSync(guides, JSON.stringify({ schema: 'kaal-shares/result@1', tool: 'kaal-guides', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', detail: { skills: [{ name, digest, outcome: 'PASS' }] } }));
  }
  const result = resultOf(verify(...(guides ? ['--guides-report', guides] : [])));
  const rules = [...result.detail.dist.map(entry => ({ dimension: 'dist', ...entry })), ...result.detail.total.map(entry => ({ dimension: 'total', ...entry }))];
  assert.ok(rules.some(entry => entry.dimension === 'dist') && rules.some(entry => entry.dimension === 'total'), 'both dimensions are reported');
  const failed = rules.filter(entry => entry.status === 'FAIL').map(entry => `${entry.dimension}:${entry.rule}`);
  assert.deepEqual(failed, [], 'no rule of the standard fails');
  if (!challenged) assert.equal(result.outcome, 'PASS', 'a package that follows the standard with evidence for its Skill is PASS');
  else context.diagnostic(`unjudged: ${rules.filter(entry => entry.status === 'UNKNOWN').map(entry => entry.rule).join(', ') || 'none'}`);
});
