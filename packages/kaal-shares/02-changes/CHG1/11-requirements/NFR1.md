---
id: NFR1
guid: 03a1e408-73d7-43cf-95cb-65959ae35dee
---

The same input always yields the same result bytes: no timestamps, no paths of the machine, no randomness, and a fixed key order.

**Verified by:** `serialize` of identical input twice and across key order of the input (`test-cases/NFR1-deterministic.test.ts`).
