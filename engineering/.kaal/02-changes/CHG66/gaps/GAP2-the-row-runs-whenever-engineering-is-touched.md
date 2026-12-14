---
id: GAP2
guid: f57026f8-3237-47e5-9b46-e1e147fa1af2
---

# GAP2 - the row runs whenever a delivery touches Engineering, and is listed in its decision

**Current (main):** the decision of `identify engineering impact` knows no row that judges the workflows.

**Target:** the decision lists `verify engineering workflows` among the rows, running exactly when Engineering is touched (the conf of Engineering covers a changed path, as it does for every path under `.github/` and `engineering/`), and the row waits for that decision. A delivery that touches nothing Engineering's confs cover skips the row, and the decision says so.
A declaration only: no status and no Test Case pointer.

