---
id: GAP8
guid: 628edaec-5f5a-4a55-8a6f-b7e5f9f88263
targets: [7bc6d5f4-d81d-4176-8bb6-8de07bfaf97a]
---

# GAP8 - accepted

**Targets:** REQ8

**Current (main):** CONTROLS has no debt engine; its legacy red-ratchet takes a hand-kept list.

**Target:** An accepted debt is a RED the Owner accepted: the rule carries `accepted`, a list of `{case, owner, exit}`, and `ceiling`, the Cases that were accepted at the last promotion. Accepted debt only shrinks: an entry that `ceiling` does not name is `grown` and fails. A RED Case that `accepted` names is allowed; a named Case that is GREEN is `stale`; an entry without its owner or exit is UNKNOWN. Where the Owner records the acceptance is not CONTROLS's: the consumer supplies the entries.
