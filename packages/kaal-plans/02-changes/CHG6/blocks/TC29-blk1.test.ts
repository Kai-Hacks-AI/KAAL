/*---
id: TC29
guid: f83e7ba1-7829-4ba9-a388-e679fbef59b1
verifies: [a362abdb-b4e9-409e-9e6f-1e9c1dcd48dd]
---*/
// Change Case of CHG6: the consumer's rows for PLANS. It reads an Observer report the consumer passes in; none exists yet, so the outcome is UNKNOWN (skipped), never GREEN.
import { test } from 'node:test';

test('BLK1: consumer rows for PLANS', (t) => {
  t.skip('UNKNOWN: no observable Case exists yet for this need');
});
