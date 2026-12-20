---
id: GAP1
guid: ccda6510-5ada-4fd1-b9cf-fee12f7d4387
---

# GAP1 - the `.githooks/` folder has a route source on main

**Current (main):** no route source exists for `.githooks/`.

**Target:** `release.githooks.conf` exists under `engineering/13-source/githooks/config/`, holding exactly the active routes `any -> wire/* -> main` and `main -> kaal/**`.

A declaration only: no status and no Test Case pointer.
