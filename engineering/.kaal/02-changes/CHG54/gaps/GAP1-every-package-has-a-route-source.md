---
id: GAP1
guid: 015e123d-d877-4ce2-ab96-a0de63a5d9af
---

# GAP1 - every package has a route source on main

**Current (main):** no package declares a route; no source exists.

**Target:** for each `packages/kaal-<cap>`, `engineering/13-source/packages/config/release.kaal-<cap>.conf` exists and holds exactly the active routes `any -> kaal/<cap>/* -> main`, `any -> eval/<cap> -> main` and `main -> kaal/*/*`.

A declaration only: no status and no Test Case pointer.
