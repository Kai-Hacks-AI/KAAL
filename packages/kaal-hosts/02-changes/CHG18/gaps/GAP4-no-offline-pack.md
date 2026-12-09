---
id: GAP4
guid: c72b6e18-0bd1-4660-90f5-29728ee66e9a
targets: [c3c90247-1c63-4111-a374-cda0801d0caf]
---

# GAP4 - HOSTS cannot pack a package folder offline

**Current:** Callers run `npm pack` themselves and parse its output.

**Target:** The public library exports `npmPack`, which packs a given folder into a tarball offline with lifecycle scripts ignored and returns the file name and the integrity npm computed.

A declaration only: no status and no Case pointer.
