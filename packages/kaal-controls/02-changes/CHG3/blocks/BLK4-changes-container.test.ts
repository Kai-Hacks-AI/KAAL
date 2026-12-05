/*---
id: TC704
guid: cc8c9a0b-c457-4afd-93fc-9754a2160446
verifies: [411491f4-d9f4-41d1-a113-1fdb6b58d9de]
---*/
// Change-only Case of CHG3: it dies with the Change. The supplier Case is found by its confirmed guid in the Observer report (KAAL_OBSERVER_REPORT).
// 
import { blockCase } from './support.ts';

blockCase('BLK4: CHANGES supplies the Change container; its Case is GREEN', 'a323d444-a888-47f7-89ad-25722f0eee40');
