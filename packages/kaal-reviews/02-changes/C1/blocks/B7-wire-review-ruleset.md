---
id: B7
guid: c5151924-f79e-4033-9ad5-9a5b48dfdeb0
from: Wirer
---

# B7 - wire the review ruleset

**Need:** Wiring of the consumer's own review ruleset: a check that starts a run with the selection of arms the consumer's configuration names for that place (for KAAL, Engineering's ruleset: P, A and B on the PR, P only in the merge queue), posts the report where reviewers look, and acts on the Judge's result.

**Why:** The eval only matters where the PR and the queue are. Which arms run where is the consumer's policy, not kaal-reviews'. Any loosening of the rules on main this needs is stated by the Wirer for the design review; this Change makes none and authorizes no wiring or ruleset change.

A block only declares the need. It carries no status and no evidence: its Case (`B7-wire-review-ruleset.test.ts`, `verifies` this guid) provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-reviews names no solution and no owner.
