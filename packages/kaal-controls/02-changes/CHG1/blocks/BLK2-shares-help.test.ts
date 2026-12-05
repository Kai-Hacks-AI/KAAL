/*---
id: TC302
guid: f521fc61-173a-4c7f-b1ca-0a34c2ff79e2
verifies: [a09f326b-1ee6-4d11-a9ee-78afb1e2a093]
---*/
// Change-only Case of CHG1: it dies with the Change. The supplier is SHARES Case TC308.
// The only input is the supplier's `kaal-tests/observer@1` report (path in KAAL_OBSERVER_REPORT). Anything short of a complete,
// successful observation of the supplier Case is UNKNOWN (a skipped test), never RED or GREEN.
import { blockCase } from './support.ts';

blockCase('BLK2: SHARES supplies the common help; its Case is GREEN', '1ee08847-558a-4328-ad90-83e79bc1dc1e');
