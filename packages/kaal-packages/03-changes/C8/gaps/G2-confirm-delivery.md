---
id: GAP2
guid: a32fc0b2-d585-4155-9628-a8ea5f0b44f2
targets: [ec4004a0-586c-4cbe-bfc8-65e8863e0e96]
---

# GAP2 - Confirm observes delivery

**Current:** There is no Confirm. Nobody observes what the destination serves.

**Target:** Confirm reads the Pack receipt and the destination only, with no local artifact and no repack, and compares name, version, integrity and dist-tag with the receipt, and whether the package is staged or published with what the consumer expects, where the destination exposes it. Confirm verifies and gives no approval. It reports confirmed, or unconfirmed naming each discrepancy separately: a wrong version, a wrong integrity and a wrong dist-tag are three different findings. A destination that cannot be reached, does not expose a state or does not yet show the version is UNKNOWN as the SHARES contract defines it, never confirmed. A state the destination does expose but that differs from what the consumer expects, such as a package that is staged when publication is expected, is a discrepancy and not UNKNOWN.

A declaration only: no status and no Case pointer.
