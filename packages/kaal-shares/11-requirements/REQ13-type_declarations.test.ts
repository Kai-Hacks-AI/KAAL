/*---
id: TC314
guid: 91f8662f-d4f7-4189-a669-b788faed2102
verifies: [f5225254-27dc-4acb-a9de-4503611cbb95]
---*/
// Target Case, RED until the DO ships the declarations. It reads the built package through its manifest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { builtRoot, manifest } from './support.ts';

test('REQ13: the library ships type declarations', () => {
  const e = manifest().exports?.['.'];
  const types = typeof e === 'object' ? e?.types : undefined;
  assert.equal(typeof types, 'string', 'exports names a types entry');
  const root = builtRoot();
  assert.ok(root, 'the built package exists');
  const path = join(root, types);
  assert.ok(existsSync(path), 'the declaration file ships');
  const text = readFileSync(path, 'utf8');
  for (const name of ['createResult', 'exitCodeOf', 'outcomeOfExit', 'serialize', 'isHelpRequest', 'helpText', 'problemsOf']) {
    assert.match(text, new RegExp(`\\b${name}\\b`), `${name} is declared`);
  }
});
