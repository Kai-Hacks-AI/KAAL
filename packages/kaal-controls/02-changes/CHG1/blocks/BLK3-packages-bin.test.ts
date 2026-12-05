/*---
id: TC303
guid: e4376f9f-c69b-43a6-9e29-5b1279e633b3
verifies: [e95351f4-66b3-4372-8944-52ed108183f7]
---*/
// Change-only Case of CHG1: it dies with the Change. The supplier is the PACKAGES Case for a declared command's bin,
// not yet named by PACKAGES, so this Case is UNKNOWN until it is.
// The only input is the supplier's `kaal-tests/observer@1` report (path in KAAL_OBSERVER_REPORT).
import { blockCase } from './support.ts';

blockCase('BLK3: PACKAGES delivers the declared command as a bin; its Case is GREEN', null);
