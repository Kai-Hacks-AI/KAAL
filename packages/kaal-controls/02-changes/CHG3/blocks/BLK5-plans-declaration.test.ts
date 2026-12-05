/*---
id: TC705
guid: 93d672d2-6977-4068-8529-67e6788fd313
verifies: [87bc1d4e-e418-470e-9a08-e47e960ffa32]
---*/
// Change-only Case of CHG3: it dies with the Change. The supplier Case is found by its confirmed guid in the Observer report (KAAL_OBSERVER_REPORT).
// The supplier has not confirmed a Case yet, so this is UNKNOWN (skipped), never GREEN.
import { blockCase } from './support.ts';

blockCase('BLK5: PLANS supplies the declaration; its Case is GREEN once confirmed', null);
