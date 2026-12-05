/*---
id: TC301
guid: e1bcc0dd-9d80-448a-8a88-adaacbeaf341
verifies: [46324366-4ee7-4a13-a196-eea7b39dbdbf]
---*/
// Change-only Case of CHG1: it dies with the Change. The supplier is SHARES Case TC302.
// The only input is the supplier's `kaal-tests/observer@1` report (path in KAAL_OBSERVER_REPORT). Anything short of a complete,
// successful observation of the supplier Case is UNKNOWN (a skipped test), never RED or GREEN.
import { blockCase } from './support.ts';

blockCase('BLK1: SHARES supplies the common result contract; its Case is GREEN', '2380de1b-e90c-4dbf-bbf2-f761082c26be');
