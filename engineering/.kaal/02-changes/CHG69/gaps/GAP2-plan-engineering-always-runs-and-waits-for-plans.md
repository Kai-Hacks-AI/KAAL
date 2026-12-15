---
id: GAP2
guid: 06968d97-bbab-4834-bcd1-974ba1f08fb8
---

# GAP2 - plan engineering always runs and waits for plans

**Current (main):** `open engineering releases` and `open engineering changes` are conditional rows of the identify decision; no row stands for plans.

**Target:** `plan engineering` has no `if:` and holds `open engineering plans`, `open engineering releases` and `open engineering changes`. `open engineering plans` is a placeholder that succeeds and says, in its summary and in its `result` JSON (`row`, `outcome: PASS`), that it waits for PLANS; it reads nothing.

A declaration only: no status and no Test Case pointer.
