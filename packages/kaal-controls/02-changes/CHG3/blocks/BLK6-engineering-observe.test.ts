/*---
id: TC706
guid: d89ce280-e5fd-4992-aeef-3eaeba511515
verifies: [57125a0b-ecb5-4d42-b9be-dcd419dac840]
---*/
// Change-only Case of CHG3: it dies with the Change. The supplier Case is found by its confirmed guid in the Observer report (KAAL_OBSERVER_REPORT).
// The supplier has not confirmed a Case yet, so this is UNKNOWN (skipped), never GREEN.
import { blockCase } from './support.ts';

blockCase('BLK6: Engineering supplies the observation in CI; its Case is GREEN once confirmed', null);
