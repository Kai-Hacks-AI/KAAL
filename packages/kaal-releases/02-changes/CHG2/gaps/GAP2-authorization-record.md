---
id: GAP2
guid: dd347e69-0f10-4841-b15c-bdec6b30824a
targets: [87754e82-f3e8-42d5-a852-c1a1527a7e31]
---

# GAP2 - a Release has no authorization record that names the exact artifact and source revision

**Current:** The Owner's go is in chat and in a readiness note, with no committed record of what exactly it covers.

**Target:** REQ3: `authorization.md` beside `release.md` names the artifact (one of the Release's contents, with its integrity), the `sourceRevision`, who authorized and when; `release` reports it, reads UNKNOWN when it is absent, and FAIL when it names an artifact the Release does not declare.

A declaration only: no status and no Case pointer.
