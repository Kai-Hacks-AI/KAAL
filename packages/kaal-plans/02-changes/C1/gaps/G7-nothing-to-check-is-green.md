---
id: G7
guid: a8727486-63df-4e26-95bb-123c37c7d0d3
targets: [f332671d-ebdf-4070-b346-2dd0f12da23c]
---

# G7 - nothing to check reads as GREEN

**Current:** A plan with no gaps and no blocks has nothing to judge, yet P1 to P3 pass it. BOOTS, GUIDES and HOSTS passed only because they have none (cross-package eval, X1).

**Target:** The readiness verdict of a plan with no gaps and no blocks is UNKNOWN, never ready (REQ8, P8). The verdict is PLANS' own; it does not run or read another Case.

A declaration only: no status and no Case pointer. It is open while a target Case for its targets is RED, plus any change Case that verifies it.
