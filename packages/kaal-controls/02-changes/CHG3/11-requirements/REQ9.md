---
id: REQ9
guid: 6acfccad-6b2e-47d1-a512-bd721c402198
---

A regression debt is a deliberate break at a release: the rule carries `release`, the release being judged, and `regression`, a list of `{case, release}`. An entry applies only while its release is the one judged; a RED Case whose entry names another release is an unrecorded RED. A named Case that is GREEN is `stale`. An entry without its release is UNKNOWN.

**Verified by:** `test-cases/REQ9-regression.test.ts`.
