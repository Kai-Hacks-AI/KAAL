/*---
id: TC31
guid: 2c8c6edf-6333-4cdf-9e01-0341136cec03
verifies: [05dc2342-9da0-4b51-8b19-31cbba2c9d76]
---*/
// Change Case of CHG7: tests the delta only. It runs and reads no other Case.
// A green `npm test` must not hide an essential Case that read UNKNOWN: with KAAL_REQUIRE_VALIDATOR=1 a missing upstream validator is a failure, not a skip.
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('GAP4: the validator requirement turns a missing validator into a failure', async () => {
  const helper = await import('../../../11-requirements/test-cases/fixtures/validator.ts').catch(() => undefined);
  assert.ok(helper && typeof helper.needValidator === 'function', 'a shared needValidator helper exists');
  const skipped: string[] = [];
  const context = { todo: (message: string) => { skipped.push(message); } };
  assert.equal(helper.needValidator(context, { available: false, required: false }), false, 'not required: the Case is UNKNOWN (todo)');
  assert.equal(skipped.length, 1);
  assert.throws(() => helper.needValidator(context, { available: false, required: true }), /validator/i, 'required: a missing validator fails the Case');
  assert.equal(helper.needValidator(context, { available: true, required: true }), true, 'present: the Case runs');
});
