---
id: GAP1
guid: 7b3c0e58-92d1-4a6f-8e47-1d5a6c9f2b03
targets: [7a5e2d91-3c48-4b0f-a6d7-e1830b9c5f24]
---

# GAP1 - `kaal-packages verify self`

**Current:** PACKAGES has no self test and ships no Case.

**Target:** `kaal-packages verify self` runs the Cases shipped with the installed package, found by the location HOSTS uses and without a manifest key, with plain `node --test`, and reports a conforming result: PASS only on a complete positive run, FAIL (a shipped Case fails or is cancelled), UNKNOWN (no shipped Case, a Case that did not run, no summary, an unsuccessful runner exit, Node too old), ERROR (wrong invocation). It reads and runs nothing but the installed copy and needs no network.
