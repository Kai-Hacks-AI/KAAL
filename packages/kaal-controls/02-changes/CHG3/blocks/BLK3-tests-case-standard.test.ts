/*---
id: TC703
guid: c1890c61-00e1-4359-ad37-5fee6f23c0dd
verifies: [c336db57-f4ad-46e1-bb12-81c29d2a7c60]
---*/
// Change-only Case of CHG3: it dies with the Change. The supplier Case is found by its confirmed guid in the Observer report (KAAL_OBSERVER_REPORT).
// 
import { blockCase } from './support.ts';

blockCase('BLK3: TESTS supplies the Case standard; its Case is GREEN', 'f17b2300-d84b-4e31-8571-d8d4a66bf356');
