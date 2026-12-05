---
id: BLK1
guid: d970bd4c-1176-4408-8f46-13e38b1defbc
from: SHARES
---

# BLK1 - the command contract

**Need:** The minimum command contract for exit codes, structured output and diagnostics, which `verify` adopts instead of defining its own.

**The need, stated precisely:** The SHARES package offers the result and exit-code contract and the help request and help text (`isHelpRequest`, `helpText`), so `verify` and `kaal-tests help` use them and define neither.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence (found by the reverse lookup, never named here), and whether the need is open is derived from that Case's outcome. kaal-tests names no solution and no owner.
