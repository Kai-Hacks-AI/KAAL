---
id: GAP1
guid: a73c5e08-91b4-4f26-8d0a-6be1f3c92d57
---

# GAP1 - nothing judges a SHARES change on SHARES itself or on its consumers

**Current (main):** no `KAAL shares` workflow; a SHARES change is judged only through other packages' checks on the SHARES their base pins.

**Target:** a workflow that runs SHARES' own self test and, for each package that depends on SHARES, that package's own self test with the SHARES of the pull request head, skipped when SHARES did not change.

A declaration only: no status and no Case pointer.
