---
id: GAP2
guid: 9e4d2a77-0c5b-4b86-a1f3-d58b7c06e2a9
targets: [6297db71-f833-426d-9033-3b898d667b19]
---

# GAP2 - Pick and Pack report their whole outcome through the result

**Current:** Pick and Pack print their own report as bare JSON; many Cases and consumers read that shape.

**Target:** Pick and Pack print one conforming result and nothing else on stdout. Their existing report is kept unchanged in `detail.report`; the exit code is the one the library gives the result. No command prints a report outside the result.
