/*---
id: TC804
guid: dcf3cda5-ca49-499b-93ed-d2a5619624b4
verifies: [2704eefd-ebd0-4377-b9de-3c266b0952bd]
---*/
// Change-only Case of CHG4: it dies with the Change. The supplier Case is found by its confirmed guid in the Observer report (KAAL_OBSERVER_REPORT).
// The supplier has not confirmed a Case yet, so this is UNKNOWN (skipped), never GREEN.
import { blockCase } from './support.ts';

blockCase('BLK4: Engineering supplies it; its Case is GREEN', null);
