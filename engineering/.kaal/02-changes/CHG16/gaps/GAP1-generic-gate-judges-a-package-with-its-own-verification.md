---
id: GAP1
guid: 44ad0161-7510-46bd-b894-3d452541c679
---

# GAP1 - the generic gate judges a package that has its own verification

**Current (main):** `tests-gate.mjs` judges kaal-guides too, so its UNKNOWN Cases (validator, SHARES reports) turn the generic job red although GUIDES' own verification supplies them.

**Target:** a declared list of packages with their own verification, which the generic gate does not judge, with every other package judged as before.

A declaration only: no status and no Case pointer.
