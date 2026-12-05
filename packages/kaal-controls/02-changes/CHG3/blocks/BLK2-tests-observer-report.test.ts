/*---
id: TC702
guid: 97725f7c-7dd8-4059-8180-59a43504f3fb
verifies: [eaa89cc0-b0e5-4a14-9c2c-12f3992647c7]
---*/
// Change-only Case of CHG3: it dies with the Change. The supplier Case is found by its confirmed guid in the Observer report (KAAL_OBSERVER_REPORT).
// 
import { blockCase } from './support.ts';

blockCase('BLK2: TESTS supplies the Observer report; its Case is GREEN', '19db086b-ba39-49c6-8d1a-70ea63141c5a');
