---
id: GAP2
guid: 98cadfb8-3a34-4aae-82f9-73517590a119
---

# GAP2 - the handoff record states the identity of the exact tarball

**Current (main):** Nothing records the integrity of the tarball that was verified, so a hand-published tarball cannot be compared with it.

**Target:** A marked block writes `handoff.json` next to the tarball: package name, version, the integrity of the tarball file (sha512 SRI, computed from the file), the source commit M, the release tag, the dispatch commit D and the run id. The integrity is computed from the file on disk, never copied from the authorization. A missing or empty tarball is an ERROR, no record.

A declaration only: no status and no Test Case pointer.
