---
id: GAP1
guid: 8f7b5212-9e6f-4ce6-adbc-3b318c2aea1d
---

# GAP1 - the gate fails on a Change's own RED Cases

**Current (main):** `tests-gate.mjs` exits 1 on any non-GREEN outcome, so every pull request that touches a package with an open Change fails `verify packages`.

**Target:** with a `planned` rule the gate lets a declared, executed RED through as reported debt and gates on everything else (unplanned RED, UNKNOWN, a planned Case absent from the report, failed or missing execution, incomplete or missing report). A planned Case observed GREEN is repayment and passes.

A declaration only: no status and no Case pointer.
