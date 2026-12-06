---
id: GAP7
guid: cd3f2ddd-7834-4113-8f90-b7dd72e95ade
targets: [fd16b29f-124b-497b-be12-e3bd788df00b]
---

# GAP7 - independence

**Targets:** REQ7

**Current (main):** The package does not exist. The training Defects (draft PRs #4144 BUG2, #4145 BUG1) are plain files in `engineering/.kaal/15-defects/` in an interim format that nothing reads; legacy `kaal-defect` is prior art, not a requirement.

**Target:** DETECTS executes no Case, judges nothing, runs no Git, GitHub or OS operation. Its only runtime dependency is the SHARES contract (bundled until SHARES is on npmjs). Defect instances stay with the consumer.
