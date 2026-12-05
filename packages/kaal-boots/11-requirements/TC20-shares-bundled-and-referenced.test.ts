/*---
id: TC20
guid: 9a990da7-7842-4d05-883f-65435497774b
verifies: [45fd6e4a-f92c-4752-95ef-5f0ad1b6e2ec]
---*/
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { sharesConsumer } from './fixtures/shares.ts';

test('TC20 verifies REQ10: BOOTS bundles SHARES and its documents point to SHARES without restating the contract', context => {
  const { bootRoot, bootManifest } = sharesConsumer(context);
  assert.ok(bootManifest.dependencies?.['@kaihacksai/kaal-shares'], 'SHARES is a declared dependency');
  assert.ok(bootManifest.bundleDependencies?.includes('@kaihacksai/kaal-shares') || bootManifest.bundledDependencies?.includes('@kaihacksai/kaal-shares'), 'SHARES is bundled');
  assert.ok(existsSync(join(bootRoot, 'node_modules', '@kaihacksai', 'kaal-shares', 'package.json')), 'the packed BOOTS carries SHARES');
  for (const document of ['README.md', 'AGENTS.md', join('skills', 'kaal-boots', 'SKILL.md')]) {
    const text = readFileSync(join(bootRoot, document), 'utf8');
    assert.ok(text.includes('@kaihacksai/kaal-shares'), `${document} points to SHARES`);
    // The contract is referenced, never restated.
    assert.doesNotMatch(text, /(^|\n)\s*[-*|]?\s*`?[0-3]`?\s*(\||-|:)?\s*(PASS|FAIL|UNKNOWN|ERROR)\b/, `${document} does not restate the exit codes`);
  }
});
