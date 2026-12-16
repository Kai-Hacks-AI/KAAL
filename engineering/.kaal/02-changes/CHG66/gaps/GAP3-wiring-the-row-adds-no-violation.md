---
id: GAP3
guid: 8bf2a3f4-338a-4ba7-87b8-b541aac80900
---

# GAP3 - wiring the row adds no violation and Engineering owns its workflow

**Current (main):** `kaal-engineering.yml` is not in the `workflows` key of `engineering/.kaal/config/engineering.conf`, so once wired the judge would count it as an unowned workflow (item 13).

**Target:** `kaal-engineering.yml` is listed as Engineering-owned. The judge over a tree with `kaal-engineering.yml` wired reports no finding of it that is FAIL or UNKNOWN, and item 13 names it as owned. The baseline the first run records is therefore the violations that exist, not one that the wiring adds.
A declaration only: no status and no Test Case pointer.

