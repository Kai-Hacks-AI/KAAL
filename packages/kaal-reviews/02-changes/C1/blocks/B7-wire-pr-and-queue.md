---
id: B7
guid: c5151924-f79e-4033-9ad5-9a5b48dfdeb0
from: Wirer
---

# B7 - wire pr and queue

**Need:** A PR check that starts the pr station on the PR head and posts the report on the PR, and a merge-queue check that starts the queue station on the composed state and acts on the Judge's result.

**Why:** The eval only matters where the PR and the queue are. Any loosening of the rules on main this needs is stated by the Wirer for Kai's design review; this Change makes none.

A block only declares the need. It carries no status and no evidence: its Case (`B7-wire-pr-and-queue.test.ts`, `verifies` this guid) provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-reviews names no solution and no owner.
