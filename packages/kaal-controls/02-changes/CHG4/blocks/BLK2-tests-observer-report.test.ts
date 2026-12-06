/*---
id: TC802
guid: 2ffbcfaf-3d32-45be-9e30-a717de1c4536
verifies: [75fd99e7-dc95-4af1-b058-e0564717253b]
---*/
// Change-only Case of CHG4: it dies with the Change. The supplier Case is found by its confirmed guid in the Observer report (KAAL_OBSERVER_REPORT).
import { blockCase } from './support.ts';

blockCase('BLK2: TESTS supplies it; its Case is GREEN', '19db086b-ba39-49c6-8d1a-70ea63141c5a');
