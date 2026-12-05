---
id: BLK1
guid: 46324366-4ee7-4a13-a196-eea7b39dbdbf
from: SHARES
---

# BLK1 - the SHARES result contract

**Need:** A package `@kaihacksai/kaal-shares` with a library that builds, prints and maps the common result.

**Why:** CONTROLS has no result envelope or exit-code mapping of its own.

**The need, stated precisely:** The library exports `createResult`, `serialize` and `exitCodeOf` for `kaal-shares/result@1`, with its vocabulary and exit-code mapping defined once, with no runtime dependency, and carries capability evidence in an opaque `detail`. The supplier owns the contract; CONTROLS restates none of it and supplies only its evidence outcomes and its `detail`.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence.
