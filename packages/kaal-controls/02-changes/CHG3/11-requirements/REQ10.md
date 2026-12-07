---
id: REQ10
guid: c8fa8c11-e006-41c5-ac51-b2b36b27d7c4
---

Debt moves one way at a time. A move is the change from a base declaration to a head declaration (two `kaal-controls/debt@1` rules): entries added, entries removed. A move that only adds, only removes or changes nothing passes; a move that adds and removes in the same step (including a Case moved from one kind to another) is `mixed-move` and fails, so repaid debt can never hide new debt. The verb is `kaal-controls prevent debt <base-rule.json> <head-rule.json>`; the evidence carries the entries added and removed. A malformed declaration is UNKNOWN. `detect debt` judges one state and never a move.

**Verified by:** `test-cases/REQ10-one-move.test.ts`.
