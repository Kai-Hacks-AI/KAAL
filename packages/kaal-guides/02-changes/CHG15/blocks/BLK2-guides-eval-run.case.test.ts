/*---
id: TC56
guid: d15e67ce-9480-4988-96d4-684d32e49ac1
verifies: [590a53e2-5d8e-4265-be71-0084f5e8b338]
---*/
// Drives the built command on a supplied eval folder; never runs an eval. UNKNOWN when anything is missing.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { run, lastResult } from '../../../11-requirements/test-cases/fixtures/command.ts';

test('BLK2: the GUIDES eval has run and its run record conforms', (context) => {
  const dir = process.env.KAAL_GUIDES_EVAL_DIR;
  if (!dir) return context.todo('UNKNOWN: no eval folder supplied (KAAL_GUIDES_EVAL_DIR)');
  if (!existsSync(dir)) return context.todo('UNKNOWN: the eval folder does not exist');
  const r = run(['verify', 'eval', dir]);
  const result = lastResult(r.stdout);
  if (!result || result.execution === 'ERROR') return context.todo('UNKNOWN: verify eval is not available or could not judge the folder');
  if (result.outcome === 'UNKNOWN') return context.todo('UNKNOWN: the eval has no complete run');
  assert.equal(result.outcome, 'PASS', JSON.stringify(result));
});
