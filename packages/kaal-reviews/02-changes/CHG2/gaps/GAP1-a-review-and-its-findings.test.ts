/*---
id: TC21
guid: 13d76640-9493-4789-8bef-618ba2c6b0ca
verifies: [bc441434-5852-4677-804e-cf72aae517d4]
---*/
// Change Case of CHG2: it verifies the gap and nothing else, executes no other Case and dies with the Change.
// It tests the delta itself, independently of the outcomes of the target Cases: the shipped command `dist/kaal-reviews.js` exists and `validate`
// answers a minimal definition with `kaal-reviews/validation@1` that conforms to the SHARES contract. RED while the command exists but does not answer so;
// UNKNOWN (skipped, never failed or passed by default) while the command has not been built yet.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { bin, cli, conformsToShares, work } from '../../../11-requirements/support.ts';

test('GAP1: kaal-reviews validate exists and answers', (t) => {
  if (!existsSync(bin)) return t.skip('UNKNOWN: dist/kaal-reviews.js is not built (BLK1 and BLK2)');
  const dir = work({ 'd.json': JSON.stringify({ scope: 's@rev', reference: 'r@earlier', criteria: ['a'] }), 'f.json': JSON.stringify({ version: 'kaal-reviews/findings@1', reviewer: { kind: 'agent', name: 'x' }, conclusions: [] }) });
  const result = cli(['validate', 'd.json', '--findings', 'f.json'], dir);
  assert.equal(result?.version, 'kaal-reviews/validation@1', 'validate answers with a versioned validation');
  const conforms = conformsToShares(result, dir);
  if (conforms === undefined) return t.skip('UNKNOWN: SHARES is not installed, so conformance to its contract is not established');
  assert.ok(conforms, 'the result conforms to the SHARES contract');
});
