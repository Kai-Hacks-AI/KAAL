# G1 - Prepare the supplier before T8 packs it

**Current:** T8 on `6395743a` exits 1 on a clean checkout. The supplier archive has no bundled TypeScript until PACKAGES dependencies are installed.

**Target:** The test harness prepares the isolated supplier from its lockfile before packing, so the existing [T8 supplier Case](../../../11-requirements/test-cases/T8-declared-typescript-build.test.mjs) can run from a clean checkout.

**Requirement:** [REQ7](../../../11-requirements/req7.md).
