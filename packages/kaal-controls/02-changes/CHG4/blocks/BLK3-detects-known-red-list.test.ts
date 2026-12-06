/*---
id: TC803
guid: 4d5e9bf0-6758-4994-a00b-e215074c2bfd
verifies: [904d9760-2781-4b54-9320-6ae3e5e3d1cd]
---*/
// Change-only Case of CHG4: it dies with the Change. The supplier Case is found by its confirmed guid in the Observer report (KAAL_OBSERVER_REPORT).
// The supplier has not confirmed a Case yet, so this is UNKNOWN (skipped), never GREEN.
import { blockCase } from './support.ts';

blockCase('BLK3: DETECTS supplies it; its Case is GREEN', null);
