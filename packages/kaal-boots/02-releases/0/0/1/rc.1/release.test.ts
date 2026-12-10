/*---
id: TC62
guid: d5b5850f-8de4-46fb-a0f3-abcec5c0dafa
verifies: [714a1af0-258a-4deb-bd90-c2144a2b9039]
---*/
// Case of the release 0.0.1-rc.1, next to it: the release counts as delivered when every Case that verifies what it delivers is GREEN, succeeded and complete in the Observer report (kaal-tests/observer@1) the consumer passes in through BOOTS_RC1_REPORT. It runs no other Case and imports nothing outside node:*. Missing, malformed, incomplete or failed evidence is UNKNOWN (skipped), never GREEN.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const delivered = [
  '8e7f1e64-f4cd-4466-a794-1a83a5138a52',
  'bb90399e-38b8-42ce-b55c-4c36a497a0c9',
  'cf9a88dd-b034-4c08-b4d8-b41b79a7c7fd',
  '0aa522de-13a3-4ffc-92bb-eae7c7a26c5a',
  'b2714b11-770d-46ba-8892-ecc058164657',
  '5661365a-7d34-460c-8ec7-f2d0a4fef0b3',
  '17bf4024-b411-45b9-bcc5-5e8ff9305715',
  '45389f9e-b917-47e9-9983-1a40b7e7cd87',
  '9a990da7-7842-4d05-883f-65435497774b',
  'd0874e2c-f12e-4444-a587-09fc2d02c848',
  '8cb2dcec-c99a-4789-a935-8339f865e60d',
  '2344bdd5-5c2a-49fd-87c7-604e687e8206',
  'e4ed5bfe-0b6a-4558-934c-e78d577ebfd9',
  'c564eca5-4bbc-4e65-a3e2-846a37aa5777',
];

test('0.0.1-rc.1: every Case that verifies what the release delivers is GREEN', context => {
  const path = process.env.BOOTS_RC1_REPORT;
  if (!path || !existsSync(path)) return context.skip('UNKNOWN: no Observer report was passed in through BOOTS_RC1_REPORT');
  let report: { schema?: unknown; complete?: unknown; cases?: Record<string, unknown>; execution?: Record<string, unknown> };
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return context.skip('UNKNOWN: the report is malformed or unreadable');
  }
  if (report?.schema !== 'kaal-tests/observer@1' || report.complete !== true) return context.skip('UNKNOWN: the report has an unsupported schema or is incomplete');
  const outcomes = delivered.map(guid => [report.cases?.[guid], report.execution?.[guid]]);
  if (outcomes.some(([outcome, run]) => (outcome !== 'GREEN' && outcome !== 'RED') || run !== 'succeeded')) return context.skip('UNKNOWN: the report holds no succeeded outcome for every delivered Case');
  assert.deepEqual(outcomes.map(([outcome]) => outcome).filter(outcome => outcome !== 'GREEN'), []);
});
