---
id: GAP4
guid: 92bc58d0-55db-41df-adfa-94e1679ca84d
---

# GAP4 - the order of a cut-over is not declared, so a gap could open between the old and the new

**Current (main):** the CHG39 order is written for editing the old rulesets in place.

**Target:** `cutover.json` declares the steps and the rollback in order (export, create the new set active beside the old, compare the effective rules, witness, disable the old, compare again and witness again, a quiet period, only then delete the old; rollback re-enables the old before the new is touched) and a simulation over the declared states shows that after every step, rollback included, the effective protection of main and of the collectors is at least that of today.

A declaration only: no status and no Test Case pointer.
