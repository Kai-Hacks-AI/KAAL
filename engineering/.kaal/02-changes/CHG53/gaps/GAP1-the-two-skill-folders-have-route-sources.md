---
id: GAP1
guid: 809c68de-268f-494a-8c2b-94b957bd908b
---

# GAP1 - the two installed Skill folders have route sources on main

**Current (main):** no route source exists for `.agents/` or `.claude/`.

**Target:** `release.agents.conf` and `release.claude.conf` exist under `engineering/13-source/{agents,claude}/config/`, each holding exactly the active routes `any -> wire/* -> main` and `main -> kaal/**`.

A declaration only: no status and no Test Case pointer.
