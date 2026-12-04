/*---
id: T-G5
guid: a944735d-4692-49ee-80bf-58cc6d933edb
verifies: [39b00946-82d8-48f4-bfbb-0cf625ad9f49]
---*/
// Change Case of C3: it tests the delta and dies with the Change. It executes no Case: it reads the Observer's report (KAAL_OBSERVER_REPORT, `kaal-tests/observer@1`). Without a report the Case is skipped, which is UNKNOWN, never closed.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { observerReport, openGap } from './gap-evidence.ts';

const report = observerReport();

test('G5: the gap is closed', { skip: report ? false : 'UNKNOWN: no Observer report (KAAL_OBSERVER_REPORT)' }, () => {
  assert.deepEqual(openGap(join(import.meta.dirname, 'G5-invented-folder-reads-green.md'), report!), []);
});
