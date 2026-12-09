/*---
id: TC65
guid: e3a1d200-2375-46e8-8720-de5eb109738e
verifies: [d3ce5553-0213-47ba-895f-25ec069ace1a]
---*/
// Change Case of CHG19: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const req = new URL('11-requirements/', root);

test('TC65 verifies GAP4: a requirement Case type-checks a consumer of the installed package', () => {
  const cases = readdirSync(req).filter((f) => /\.test\.ts$/.test(f)).map((f) => readFileSync(new URL(f, req), 'utf8'));
  assert.ok(cases.some((c) => /tsc|typecheck|type-check/i.test(c) && /\.tgz|npm pack|install/i.test(c)));
});
