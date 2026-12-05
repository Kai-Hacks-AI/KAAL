/*---
id: TC701
guid: 385938c9-d58d-40fd-9a93-42c9f2e5aab3
verifies: [870f976f-2e8b-4c32-9b3b-2530a4c07f9e]
---*/
// Change-only Case of CHG3: it dies with the Change. The supplier Case is found by its confirmed guid in the Observer report (KAAL_OBSERVER_REPORT).
// 
import { blockCase } from './support.ts';

blockCase('BLK1: SHARES supplies the common result contract; its Case is GREEN', '2380de1b-e90c-4dbf-bbf2-f761082c26be');
