/*---
id: TC61
guid: 88d5ab80-f6c9-491b-88dc-4b879c07db90
verifies: [3dafb2c7-288d-4524-a9c2-4fbcca27918c]
---*/
// Case of the release 0.0.1-rc.0, next to it. It holds no list of Cases: the release is judged by the two generic Tests of RELEASES, Started (a Change targets it) and Delivered (every Change that targets it is delivered), as the consumer composes them. The consumer runs `kaal-releases status` over the Change facts and passes its result (kaal-shares/result@1) in through BOOTS_RC0_STATUS. `closed` is GREEN, `open` and `not-started` are RED (not delivered), and a missing, unreadable or inconclusive result, or an `unknown` status, is UNKNOWN (skipped), never GREEN. It runs no other Case and imports nothing outside node:*.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const release = '0.0.1-rc.0';

test('rc.0: the release is delivered (Started and Delivered, derived)', context => {
  const path = process.env.BOOTS_RC0_STATUS;
  if (!path || !existsSync(path)) return context.skip('UNKNOWN: no release status was passed in through BOOTS_RC0_STATUS');
  let result: { schema?: unknown; execution?: unknown; detail?: { releases?: unknown } };
  try {
    result = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return context.skip('UNKNOWN: the status result is malformed or unreadable');
  }
  // The detail shape follows RELEASES' status (REQ5); the DO adapts only this reading to it.
  const rows = result?.detail?.releases;
  const row = Array.isArray(rows) ? rows.find((candidate: { id?: unknown }) => candidate?.id === release) : undefined;
  if (result?.schema !== 'kaal-shares/result@1' || result.execution !== 'COMPLETED' || !row) return context.skip('UNKNOWN: the status result does not state this release');
  if (row.status !== 'closed' && row.status !== 'open' && row.status !== 'not-started') return context.skip('UNKNOWN: the status of this release is inconclusive');
  assert.equal(row.status, 'closed');
});
