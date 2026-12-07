/*---
id: TC4
guid: 79d401bd-51c3-496f-b120-d9c6d451b37e
verifies: [0d4e5fbb-e9f7-498f-8f9b-2c3fc247c1da]
---*/
// Release Case of CHG5: it reads the Observer report (`kaal-tests/observer@1`) that the consumer passes in through
// CHANGES_CHG5_BLK1_REPORT. It imports nothing from TESTS and runs no other Case. Missing, incomplete or failed-execution
// evidence is UNKNOWN (skipped), never GREEN; RED is only an observed verification failure.
import { test } from 'node:test';
import { observedGreen } from './observer-report.ts';

const supplierCaseGuids: string[] = ['55084f06-fffb-4e8f-8f41-b6f93fa7fd84', '1274065c-96f5-4774-b8e6-62830d362f67', 'b543c311-85fc-49a5-911e-c7f7ec7c8234', 'a323d444-a888-47f7-89ad-25722f0eee40', '69619da6-11fb-4218-a758-ddbc99a3f89d', '3db2ec6a-f347-4364-99e0-0af2ee1d9669', '2630cf65-1381-4753-80e1-b4c2cd235346', '3160b5f0-7416-4bd6-bc05-7432b567073f', '667f4bca-c1a6-4364-9624-1ab8a10c94d6'];

test('BLK1: CHANGES Cases GREEN on main', (t) => {
  if (supplierCaseGuids.length === 0) return t.skip('UNKNOWN: no observable Case exists yet for this step');
  for (const guid of supplierCaseGuids) observedGreen(t, guid, 'CHANGES_CHG5_BLK1_REPORT');
});
