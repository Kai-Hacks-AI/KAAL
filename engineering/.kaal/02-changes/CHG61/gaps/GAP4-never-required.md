---
id: GAP4
guid: 508420e7-db28-43ce-9a71-db2ef904f72a
---

# GAP4 - nothing waits for the row and no ruleset requires it

**Current (main):** not applicable, there is no row.

**Target:** the row is never required and nothing waits for it. No other workflow source names `KAAL packages` or `open packages dependencies` in `needs`, no workflow aggregates it, the ruleset sources under `engineering/13-source/github/rulesets/` and `engineering/.kaal/` hold no required check of that name, and the job sets no `continue-on-error` to hide a failure. Making it required is a ruleset change that needs the Owner's go and a separate Change.

A declaration only: no status and no Test Case pointer.
