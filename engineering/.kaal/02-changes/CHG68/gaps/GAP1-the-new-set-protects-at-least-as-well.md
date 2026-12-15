---
id: GAP1
guid: 74bf6d27-8d97-436f-b3c2-945336fb41b7
---

# GAP1 - the legacy rulesets are the only protection and the new set is not declared

**Current (main):** `old promotion` (24951062) and `old integration` (24952357) protect main and the collectors; `40 - promoting` (27596975) exists, disabled, with no rule. The new protection is not declared anywhere.

**Target:** the new set is declared in full as states (`after-50-promoting.json` for main, `after-20-collecting.json` for the collectors, and one ruleset per family for the approval rule of `10 - integrating`: `after-00-planning.json`, `after-30-wiring.json`, `after-40-hotfixing.json`) and holds, for every rule of the old rulesets, a rule that protects at least as well: the same rules, the review demands, the required checks (each old CodeQL context mapped to its new name in `equivalence.json`, marked `demonstrated: false` until the witnesses show it), code scanning and the merge queue, with no bypass actor and enforcement active. Parity first: nothing is dropped; friction is not made stricter.

A declaration only: no status and no Test Case pointer.
