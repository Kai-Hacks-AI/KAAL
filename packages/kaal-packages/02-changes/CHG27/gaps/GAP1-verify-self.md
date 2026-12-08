---
id: GAP1
guid: 7b3c0e58-92d1-4a6f-8e47-1d5a6c9f2b03
targets: [7a5e2d91-3c48-4b0f-a6d7-e1830b9c5f24]
---

# GAP1 - `kaal-packages verify self`

**Current:** PACKAGES has no self test and ships no Case.

**Target:** `kaal-packages verify self` runs the Cases that the manifest key `kaal.selfCheck` names, shipped with the installed package, with plain `node --test`, and reports a conforming result: PASS, FAIL (a shipped Case fails), UNKNOWN (no shipped Case or the run cannot tell), ERROR (wrong invocation). It reads and runs nothing but the installed copy and needs no network.
