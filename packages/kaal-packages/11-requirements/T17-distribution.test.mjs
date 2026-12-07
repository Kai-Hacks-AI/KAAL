/*---
id: TC48
guid: 4301c656-4856-4a16-8410-d60542b17c4f
verifies: [15cd9da4-122c-4924-9dc4-583cf93827e8]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { setup } from './fixtures/pick-pack.mjs';
import { resultOf } from './fixtures/shares.mjs';

// The distribution rules, checked by `kaal-packages verify dist`. KAAL_DISTRIBUTION names the prepared dist or the archive to challenge
// (KAAL_SKILL_VERIFIER optionally names GUIDES' location-based verifier command). Without it the Case distributes a package of its own.
function following(work) {
  const root = join(work, 'following');
  mkdirSync(join(root, 'skills', 'demo', 'scripts'), { recursive: true });
  writeFileSync(join(root, 'skills', 'demo', 'SKILL.md'), '---\nname: demo\ndescription: A demo Skill.\n---\n\n# Demo\n');
  writeFileSync(join(root, 'skills', 'demo', 'scripts', 'cli.js'), '#!/usr/bin/env node\nconsole.log("ok");\n', { mode: 0o755 });
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'distribution-target-fixture', version: '1.0.0', license: 'MIT', kaal: {}, bin: { demo: 'skills/demo/scripts/cli.js' }, files: ['skills/'] }));
  writeFileSync(join(root, 'README.md'), '# Distribution target fixture\n');
  writeFileSync(join(root, 'LICENSE'), 'MIT fixture\n');
  return root;
}

test('TC48 verifies REQ20: a distribution follows its manifest and the common distribution rules', context => {
  const environment = setup(context);
  const challenged = process.env.KAAL_DISTRIBUTION;
  const subject = challenged ?? JSON.parse(environment.command('pick', following(environment.work)).stdout).dist;
  const options = process.env.KAAL_SKILL_VERIFIER ? ['--skill-verifier', process.env.KAAL_SKILL_VERIFIER] : [];
  const result = resultOf(environment.command('verify', 'dist', subject, ...options));
  assert.equal(result.execution, 'COMPLETED');
  const failed = result.detail.rules.filter(entry => entry.status === 'FAIL').map(entry => entry.rule);
  assert.deepEqual(failed, [], 'no distribution rule fails');
  context.diagnostic(`unjudged: ${result.detail.rules.filter(entry => entry.status === 'UNKNOWN').map(entry => entry.rule).join(', ') || 'none'}`);
});
