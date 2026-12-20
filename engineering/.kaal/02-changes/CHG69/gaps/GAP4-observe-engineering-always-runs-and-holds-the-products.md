---
id: GAP4
guid: 80b8cdf7-88cc-40cb-8785-a27b8ca5fca0
---

# GAP4 - observe engineering always runs and holds Engineering's products

**Current (main):** `verify engineering standard` waits for `prepare engineering`, and `open engineering workflows` and `verify engineering workflows` are two rows that both depend on the identify decision.

**Target:** `observe engineering` has no `if:` and holds `observe engineering standard` (the same Cases as `verify engineering standard`) and `observe engineering workflows` (the listing and the judgement as one row, one value, the artifact `workflow-judgement`). Neither waits for `change engineering`.

A declaration only: no status and no Test Case pointer.
