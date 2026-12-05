---
id: GAP2
guid: 43e4d4db-2a96-48f7-9fd7-7aac4584143a
---

# GAP2 - release tags can be moved or deleted

**Current (main):** No active ruleset covers the release tag pattern in `engineering/.kaal/config/publishing.json`, so a release tag, once created, can be updated, moved or deleted by any writer.

**Target:** No actor can update, delete or force-move a release tag: the rules `update`, `deletion` and `non_fast_forward` cover the pattern, in rulesets with no bypass actor. This holds independently of who may create the tag, so it is established before any Publisher exists (a manually created release tag is immutable too).

A declaration only: no status and no Case pointer.
