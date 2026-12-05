---
id: GAP2
guid: a32fc0b2-d585-4155-9628-a8ea5f0b44f2
targets: [ec4004a0-586c-4cbe-bfc8-65e8863e0e96]
---

# GAP2 - Confirm observes delivery

**Current:** There is no Confirm. Nobody observes what the destination serves.

**Target:** Confirm retrieves the published artifact from the destination on its own and compares name, version, integrity and dist-tag with the Pack record. It reports confirmed, or unconfirmed with the discrepancy. A destination that cannot be reached or does not yet show the version is UNKNOWN.

A declaration only: no status and no Case pointer.
