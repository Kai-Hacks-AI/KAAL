---
id: REQ8
guid: 7bc6d5f4-d81d-4176-8bb6-8de07bfaf97a
---

An accepted debt is a RED the Owner accepted: the rule carries `accepted`, a list of `{case, owner, exit}`, and `ceiling`, the Cases that were accepted at the last promotion. Accepted debt only shrinks: an entry that `ceiling` does not name is `grown` and fails. A RED Case that `accepted` names is allowed; a named Case that is GREEN is `stale`; an entry without its owner or exit is UNKNOWN. Where the Owner records the acceptance is not CONTROLS's: the consumer supplies the entries.

**Verified by:** `test-cases/REQ8-accepted.test.ts`.
