---
id: REQ19
guid: 6187fb48-afd7-4f87-8313-f7fa53eddce6
---

Cross planning is negotiation, not cross-verification, and CHANGES takes no part in the negotiation: it owns the Change and the Gap, and knows nothing of Plans or Blocks. What CHANGES states is the boundary of its own Test Cases: every Test Case verifies elements of its own package only: a Gap of the Change, or a requirement of the solution it sits beside, kept distinct from the Gap. It never verifies a Change, its own or a supplier's, and never names a guid outside the package, the Gap or Change of a supplier least of all. No Test Case reaches into another package. The public check reports each `verifies` guid of a Test Case that is not an element of the package as a fact with rule REQ19 whose `element` is the path of the Test Case, whose `found` is "guid outside the package <guid>" and whose `expected` is "a guid of this package", with the guid exactly as written and never resolved. A Change closes its own Gaps: the delivery of a Change is derived from the evidence of its own Gaps and never from a Gap of another capability.
