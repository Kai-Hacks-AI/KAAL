---
id: GAP1
guid: 8f7b5212-9e6f-4ce6-adbc-3b318c2aea1d
---

# GAP1 - the gate fails on a Change's own RED Cases

**Current (main):** `tests-gate.mjs` exits 1 on any non-GREEN outcome, so every pull request that touches a package with an open Change fails `verify packages`, and nothing composes a debt judgement.

**Target:** Engineering composes *assemble* and `kaal-controls check debt` for a package and returns CONTROLS' SHARES exit code and result unchanged, with no judgement of its own.

A declaration only: no status and no Case pointer.
