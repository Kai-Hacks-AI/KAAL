/*---
id: TC5
guid: 7db3b3b7-0040-415c-810a-00af7905ca03
verifies: [bcb107b6-7552-4ba0-a92f-cae53ecc6ae6]
---*/
// Change Case of C2: it dies with the Change. The owner of the need may adopt or replace it.
// It consumes the Observer report supplied from outside and never launches the Observer or runs a supplier Case.
import { test } from 'node:test';
import { consume } from './support.mjs';

// PACKAGES has confirmed no Case for a delivered identity yet, so the guid is null and the need is open: the Observer reads this Case as UNKNOWN.
const PACKAGES_IDENTITY_CASE = null;

test('BLK1: PACKAGES delivers a package version identity that a build carries, observed GREEN, succeeded and complete', context => {
  consume(context, [[PACKAGES_IDENTITY_CASE, 'a delivered package version identity']]);
});
