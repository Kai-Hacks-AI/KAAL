/*---
id: TC35
guid: 0e7f9b24-5d18-4a63-b2c1-9f4a8d3e7c60
verifies: [a1d3c5b9-0b76-4f0e-8a7c-6e2d9f4b1c35]
---*/
// Change Case of CHG8: PACKAGES' Pick assembles the declared Skill. It reads an Observer report the consumer passes in; none exists yet, so the outcome is UNKNOWN (skipped), never GREEN.
import { test } from 'node:test';

test('BLK1: the declared Skill is assembled by Pick', (t) => {
  t.skip('UNKNOWN: no observable Case exists yet for this need');
});
