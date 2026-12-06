---
id: GAP7
guid: cd3f2ddd-7834-4113-8f90-b7dd72e95ade
targets: [fd16b29f-124b-497b-be12-e3bd788df00b]
---

# GAP7 - independence

**Targets:** REQ7

**Current (main):** The package does not exist. The training Defects (draft PRs #4144 BUG2, #4145 BUG1) are plain files in `engineering/.kaal/15-defects/` in an interim format that nothing reads; legacy `kaal-defect` is prior art, not a requirement.

**Target:** DETECTS executes no Case, judges nothing, runs no Git, GitHub or OS operation. It has no development or runtime dependency on TESTS, CONTROLS or GUARDS (or any other peer capability); its only dependencies are the common SHARES contract (bundled until SHARES is on npmjs) and, if ever needed, HOSTS. The consumer composes DETECTS with its peers through their public contracts (the Defect record, the known-red list, the SHARES result), and DETECTS delivers value on its own and more in composition. Defect instances stay with the consumer.
