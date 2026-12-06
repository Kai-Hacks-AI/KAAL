/*---
id: TC801
guid: b21d9b11-9bce-467a-946f-6292a8d0bf3c
verifies: [b717d03f-426e-4835-b1bf-f6313bedb9cb]
---*/
// Change-only Case of CHG4: it dies with the Change. The supplier Case is found by its confirmed guid in the Observer report (KAAL_OBSERVER_REPORT).
import { blockCase } from './support.ts';

blockCase('BLK1: SHARES supplies it; its Case is GREEN', '2380de1b-e90c-4dbf-bbf2-f761082c26be');
