---
id: C3-G1
guid: 756131af-7a10-463c-abd3-e172796c89a2
---

# G1 - Prepare the supplier before T8 packs it

**Current:** T8 on `6395743a` exits 1 on a clean checkout. The supplier archive has no bundled TypeScript until PACKAGES dependencies are installed.

**Target:** The test harness prepares the isolated supplier from its lockfile before packing, so the existing supplier Case for declared builds can run from a clean checkout.

**Requirement:** [REQ7](../../../11-requirements/req7.md).
