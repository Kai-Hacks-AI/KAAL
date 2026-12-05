---
id: GAP2
guid: a32fc0b2-d585-4155-9628-a8ea5f0b44f2
targets: [ec4004a0-586c-4cbe-bfc8-65e8863e0e96]
---

# GAP2 - Confirm observes delivery

**Current:** There is no Confirm. Nobody observes what the destination serves.

**Target:** Confirm reads the Pack receipt and the destination only, with no local artifact and no repack, and compares name, version, integrity and dist-tag with the receipt once the destination serves the package. The Owner's approval at the destination belongs to Confirm: Confirm waits on it, observes it and never gives it. A package that is staged and not yet approved is UNKNOWN, as UNKNOWN (exit 2 of the common command contract), never confirmed and never a tool failure. It reports confirmed, or unconfirmed naming each discrepancy separately: a wrong version, a wrong integrity and a wrong dist-tag are three different findings. A destination that cannot be reached or does not yet show the version is UNKNOWN, never confirmed.

A declaration only: no status and no Case pointer.
