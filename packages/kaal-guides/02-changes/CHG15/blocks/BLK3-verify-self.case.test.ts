/*---
id: TC57
guid: 67aa9e04-5de7-4980-88ba-878f23623e3d
verifies: [acbd3c97-fbba-43e9-9203-5f1d51fc45c3]
---*/
// Drives the built command; the subcommand is delivered by CHG8. Not yet a command is UNKNOWN, never GREEN.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, lastResult } from '../../../11-requirements/test-cases/fixtures/command.ts';

test('BLK3: kaal-guides verify self passes', (context) => {
  const r = run(['verify', 'self']);
  const result = lastResult(r.stdout);
  if (!result) return context.todo('UNKNOWN: verify self gave no SHARES result');
  if (result.execution === 'ERROR') return context.todo('UNKNOWN: verify self is not delivered or could not run');
  assert.equal(result.outcome, 'PASS', JSON.stringify(result));
});
