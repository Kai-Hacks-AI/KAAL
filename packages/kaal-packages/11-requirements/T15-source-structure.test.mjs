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

// The source structure, checked by `kaal-packages verify source`. KAAL_PACKAGE_DIR names the package directory to challenge.
// Without it the Case checks a package of its own that follows the structure.
function following(work) {
  const root = join(work, 'following');
  for (const folder of ['10-intent', '11-requirements', '12-architecture', '13-source', '14-operations']) mkdirSync(join(root, folder), { recursive: true });
  for (const file of ['AGENTS.md', 'README.md', 'LICENSE']) writeFileSync(join(root, file), `# ${file}\n`);
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'structure-target-fixture', version: '1.0.0', license: 'MIT', files: ['skills/'], kaal: {} }));
  return root;
}

test('TC45 verifies REQ18: a source package follows the common KAAL package structure', context => {
  const environment = setup(context);
  const challenged = process.env.KAAL_PACKAGE_DIR;
  const result = resultOf(environment.command('verify', 'source', challenged ?? following(environment.work)));
  assert.equal(result.execution, 'COMPLETED');
  const failed = result.detail.rules.filter(entry => entry.status === 'FAIL').map(entry => entry.rule);
  assert.deepEqual(failed, [], 'no rule of the structure fails');
  assert.equal(result.outcome, 'PASS', 'a verdict that is not PASS, UNKNOWN included, is not conformance');
});
