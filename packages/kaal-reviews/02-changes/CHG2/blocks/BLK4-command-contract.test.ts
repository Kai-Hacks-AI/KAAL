/*---
id: TC26
guid: 159d105a-6296-49a7-b0ae-aab08d5668e0
verifies: [ea99db25-253a-466a-baba-42c9fb93fdc0]
---*/
// Change-only Case of CHG2: it verifies the block and nothing else, executes nothing and dies with the Change.
// It reads the TESTS Observer report passed in (KAAL_OBSERVER_REPORT) and finds the supplier Case by its confirmed guid. A null guid, a missing,
// unreadable or incomplete report, or a Case that is not observed is UNKNOWN: the Case is skipped, never failed and never passed by default.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { supplierOutcome } from './support.ts';

// SHARES' Cases for the command contract: exit code to outcome, result creation, inconclusive evidence, mandatory help. The need is met when all four are GREEN. Incomplete evidence is evaluated first: any UNKNOWN makes the block UNKNOWN before a RED or GREEN is read.
const suppliers = ['d1bc0005-e98c-4c74-9c0c-e89f28c4cc50', '2380de1b-e90c-4dbf-bbf2-f761082c26be', '1434ec89-7a40-46b2-9641-179f0df55824', '1ee08847-558a-4328-ad90-83e79bc1dc1e'];

test('BLK4: the supplier meets the need', (t) => {
  const e = suppliers.map((g) => supplierOutcome(g));
  const unknown = e.filter((x) => x.outcome === 'UNKNOWN');
  if (unknown.length) return t.skip(`UNKNOWN: a shared command contract: ${unknown.flatMap((x) => x.reasons).join('; ')}`);
  const red = e.find((x) => x.outcome === 'RED');
  if (red) assert.fail(`a SHARES Case is RED: ${red.reasons.join('; ')}`);
});
