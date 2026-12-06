---
id: GAP2
guid: 04439a77-0945-4900-9d80-8cee2bb1b07a
---

# GAP2 - A check the queue requires never reports there

**Current (main):** The only `KAAL tests` check runs on `pull_request` only, so a merge group never gets its result, and no check tests a hotfix on itself and its boundary.

**Target:** Every context a ruleset source requires is the name of a job whose workflow source also triggers on `merge_group`.

A declaration only: no status and no Case pointer.
