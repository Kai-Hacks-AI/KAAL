---
id: GAP10
guid: d438825b-6237-4f82-b3d4-56723155f680
targets: [c8fa8c11-e006-41c5-ac51-b2b36b27d7c4]
---

# GAP10 - one move

**Targets:** REQ10

**Current (main):** CONTROLS has no debt engine and no judgement of a move.

**Target:** Debt moves one way at a time. A move is the change from a base declaration to a head declaration (two `kaal-controls/debt@1` rules): entries added, entries removed. A move that only adds, only removes or changes nothing passes; a move that adds and removes in the same step (including a Case moved from one kind to another) is `mixed-move` and fails, so repaid debt can never hide new debt. The verb is `kaal-controls prevent debt <base-rule.json> <head-rule.json>`; the evidence carries the entries added and removed. A malformed declaration is UNKNOWN. `detect debt` judges one state and never a move.
