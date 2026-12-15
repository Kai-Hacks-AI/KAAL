---
id: GAP2
guid: f57026f8-3237-47e5-9b46-e1e147fa1af2
---

# GAP2 - the row runs whenever Engineering is touched or the capability inventory changes

**Current (main):** the decision of `identify engineering impact` knows no row that judges the workflows, and a capability added to or removed from `packages/` is no trigger of any Engineering row.

**Target:** the decision lists `verify engineering workflows` and a boolean output `judge` says whether it runs: when a conf of Engineering covers a changed path (everything under `.github/` and `engineering/`), or when a folder under `packages/` is added or removed by the delivery (the capability inventory, which the judge reads: a capability without its workflow or conf is a finding). The decision names the added and removed capabilities. An ordinary change inside an existing package does not run the row, and a delivery that adds or removes a capability runs this row only, not the other Engineering rows.

A declaration only: no status and no Test Case pointer.
