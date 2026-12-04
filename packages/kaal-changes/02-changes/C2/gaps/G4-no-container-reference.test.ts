/*---
id: T-G4
guid: 64a6fd73-6e30-4f5b-bb56-9e53b64a2f78
verifies: [8f6d0343-3fbb-4603-ba80-2d5ba49ffad8]
---*/
// Change Case of C2: it tests the delta and dies with the Change. It executes no Case: it reads the Observer's report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`). Without a report the Case is skipped, which is UNKNOWN, never closed.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { observerReport, openGap } from './gap-evidence.ts';

const report = observerReport();

test('G4: the gap is closed', { skip: report ? false : 'UNKNOWN: no Observer report (KAAL_OBSERVER_REPORT)' }, () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G4-no-container-reference.md'), report!), []);
});
