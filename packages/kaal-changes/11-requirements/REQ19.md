---
id: REQ19
guid: 6187fb48-afd7-4f87-8313-f7fa53eddce6
---

A Test Case that sits in a Change beside a Block (a plan Test Case) names with `verifies` the Block and, as written, the guid of a Change of another package, the supplier's: the Block is verified by the plan Test Case, and the plan Test Case verifies the supplier's Change. The foreign guid is opaque: CHANGES carries it as written, never resolves it and imports nothing of the supplier. Only a plan Test Case may name a guid outside the package. A Test Case of the solution, and a change Test Case beside a Gap, verify elements of their own package only. The public check reports every guid in `verifies` that is not an element of the package as a fact with rule REQ19: for a plan Test Case that also verifies a Block of its own Change, `found` and `expected` are both "a foreign Change guid beside a Block"; for any other Test Case, `found` is "a guid outside the package" and `expected` is "a guid of this package". The delivery of the consumer's Change is still derived from the evidence of its own verifying Test Cases, and nothing is derived from the foreign Change.
