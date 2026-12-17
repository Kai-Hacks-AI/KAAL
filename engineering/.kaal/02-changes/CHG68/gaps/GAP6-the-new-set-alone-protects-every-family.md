---
id: GAP6
guid: f25837ee-1526-49db-a664-e1fc73cf6c23
---

# GAP6 - the new set is only shown to protect together with the old, and wiring and hotfixing are not covered by the parity

**Current (main):** parity is declared for main and the collectors, and only as the union with the old set. Wiring and hotfixing branches take their approval from `10 - integrating`, which retires; branches of an off-shape name that the old set protects today (for example `kaal/x`) have no declared counterpart.

**Target:** the new set **alone** (the old rulesets taken out) protects every branch name observed in `states/calibration.json`, and main, at least as well as the old set does: for main, a collector, a wiring branch (`wire/x`, incl. its non-fast-forward rule) and a hotfix branch (`hotfix/x`, incl. the approval of `10 - integrating`), and for every off-shape name that is protected today. The comparison, the cut-over (a step compares the new set alone before the old is disabled) and the witnesses cover all four families. CodeQL equivalence stays `demonstrated: false` until a witness shows it.

A declaration only: no status and no Test Case pointer.
