/*---
id: TC8
guid: 20930389-947e-4937-98dc-d9589932b6aa
verifies: [e5885418-5f78-4208-b87d-fcf326463e9d]
---*/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run, skillDir, lastResult, conformance } from '../../../11-requirements/test-cases/fixtures/command.ts';

test('GAP1: a result line SHARES accepts, ERROR for misuse', (context) => {
  const ok = run(['verify', skillDir('valid')]);
  assert.equal((lastResult(ok.stdout) as { schema?: string } | undefined)?.schema, 'kaal-shares/result@1');
  const misuse = run(['verify']);
  assert.equal(lastResult(misuse.stdout)?.execution, 'ERROR');
  const c = conformance(misuse);
  if (!c) return context.todo('UNKNOWN: kaal-shares verify result is not available');
  assert.equal(c.result?.outcome, 'PASS');
});
