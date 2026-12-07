---
id: GAP9
guid: 0420c99b-b81a-4596-80be-d609fe418cea
targets: [6acfccad-6b2e-47d1-a512-bd721c402198]
---

# GAP9 - regression

**Targets:** REQ9

**Current (main):** CONTROLS has no debt engine; its legacy red-ratchet takes a hand-kept list.

**Target:** A regression debt is a deliberate break at a release: the rule carries `release`, the release being judged, and `regression`, a list of `{case, release}`. An entry applies only while its release is the one judged; a RED Case whose entry names another release is an unrecorded RED. A named Case that is GREEN is `stale`. An entry without its release is UNKNOWN.
