---
id: BLK1
guid: 6412a970-3854-40d9-a455-21d301a6064b
from: SHARES
---

# BLK1 - the published SHARES artifact on npmjs

**Need:** `@kaihacksai/kaal-shares` is available on npmjs at a version CONTROLS can declare as a dependency (rc.0 on dist-tag `next`), and its availability is shown by publication evidence, not by presence on main.

**Why:** CONTROLS consumes the published SHARES, never a vendored tarball. SHARES on main is not publication evidence.

**The need, stated precisely:** the Confirm result of PACKAGES for the published artifact (`kaal-shares/result@1`, a COMPLETED PASS for dist-tag `next` of exactly `@kaihacksai/kaal-shares@0.0.1-rc.0`, not any other version), handed to the consumer. The block names the need only; it carries no status and no evidence. A Test Case that `verifies` this guid provides the evidence, and an absent or unconfirmed record is UNKNOWN, never satisfied.
