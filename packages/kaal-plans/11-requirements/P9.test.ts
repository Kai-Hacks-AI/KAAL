/*---
id: P9
guid: 878317ab-abae-4458-a0b9-9806bd8652d6
verifies: [d96b28e6-0149-4a57-b3d9-550e42b06fbb]
---*/
// a Case points at several targets only in one context and only in its own package
// RED at PLAN: the check p9 does not exist yet (G8).
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import * as conformance from './conformance.ts';

const fx = (name: string) => join(import.meta.dirname, 'fixtures', name);
const p9 = (conformance as unknown as Record<string, (pkg?: string) => string[]>).p9;

test('P9: the check exists', () => {
  assert.equal(typeof p9, 'function', 'conformance.ts has the check p9');
});

for (const [name, why] of [['mixed', 'a requirement and a gap'], ['mixedwhere', 'a requirement and an architecture element'], ['foreign', 'a guid of another package']]) {
  test(`P9: a Case that verifies ${why} is flagged`, () => {
    assert.equal(typeof p9, 'function', 'the check exists');
    assert.notDeepEqual(p9(fx(name)), []);
  });
}

test('P9: a conforming package is accepted', () => {
  assert.equal(typeof p9, 'function', 'the check exists');
  assert.deepEqual(p9(fx('conforming9')), []);
});
