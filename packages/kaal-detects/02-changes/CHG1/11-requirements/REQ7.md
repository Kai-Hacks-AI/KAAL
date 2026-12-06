---
id: REQ7
guid: fd16b29f-124b-497b-be12-e3bd788df00b
---

DETECTS executes no Case, judges nothing, runs no Git, GitHub or OS operation. It has no development or runtime dependency on TESTS, CONTROLS or GUARDS (or any other peer capability); its only dependencies are the common SHARES contract (bundled until SHARES is on npmjs) and, if ever needed, HOSTS. The consumer composes DETECTS with its peers through their public contracts (the Defect record, the known-red list, the SHARES result), and DETECTS delivers value on its own and more in composition. Defect instances stay with the consumer.

**Verified by:** the built package's imports and manifest (`test-cases/REQ7.test.ts`).
