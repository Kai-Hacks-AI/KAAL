---
id: REQ7
guid: 9d335bdb-104a-4a7d-bb45-2ce1a4667908
---

A known debt is a Defect that DETECTS recorded: the rule carries `known`, a list of `{case, defect}` where `case` is the guid of a Case that verifies the Defect and `defect` is its id. The owner is the Defect record and the exit is its fix. A RED Case that `known` names is allowed; a named Case that is GREEN is `stale` in every phase (the fix landed, the entry leaves with it); an entry without its `defect` is UNKNOWN.

**Verified by:** `test-cases/REQ7-known.test.ts`.
