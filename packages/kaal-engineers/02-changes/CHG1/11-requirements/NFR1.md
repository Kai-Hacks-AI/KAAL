---
id: NFR1
guid: e6c5434e-f3fd-4afb-ba23-c64a6ba52dbe
---

The same input always yields the same result bytes: no timestamps, no machine paths, no randomness. The judgement of a workflow does not depend on the machine it runs on.

**Verified by:** `verify workflow` twice on the same file, and once with the file in a different directory, gives identical result bytes. (`test-cases/NFR1-deterministic.test.ts`).
