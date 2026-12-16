---
id: GAP1
guid: 772828e8-4fdf-4578-9fc4-686eb59d5217
targets: [34c6fd5a-e37b-44d4-92f7-67210b03aec3]
---

# GAP1 - a delivery whose paths have different complete routes passes

**Current:** `route` judges each path on the hop and passes a delivery whose paths have different complete routes whenever each route contains the hop.

**Target:** REQ3 amended: one delivery is one envelope with one complete route; paths with different complete routes are refused even where the hop coincides; a SYNC is a separate operation outside the rule.

A declaration only: no status and no Case pointer.
