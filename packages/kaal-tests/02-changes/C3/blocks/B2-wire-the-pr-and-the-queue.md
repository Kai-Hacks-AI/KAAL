---
id: B2
guid: 2f7e77cd-9fc1-46ea-be03-99a81ca9eda0
from: Wirer
---

# B2 - wire the pr and the queue

**Need:** A PR check that starts the agent arms on the PR head and posts the observation on the PR, and a merge-queue check that runs arm P only on the composed state and ejects RED or UNKNOWN.

**Why:** The eval only matters if it runs where the PR and the queue are.

**The need, stated precisely:** While a PR is open, the agent arms run on its head and the observation appears on the PR as review evidence. After approval, the merge queue runs the package's own Cases (arm P) on the composed state; GREEN merges, RED or UNKNOWN is ejected. No agent runs in the queue. Any loosening of the rules on main that this needs is stated by the Wirer for the design review; this Change makes none.

A block only declares the need. It carries no status and no evidence: its Case (`B2-wire-the-pr-and-the-queue.test.ts`, `verifies` this guid) provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-tests names no solution and no owner.
