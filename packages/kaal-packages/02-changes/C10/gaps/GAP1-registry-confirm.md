---
id: GAP1
guid: 3178596c-6cd2-4cd6-b45f-517c799cc804
targets: [ec4004a0-586c-4cbe-bfc8-65e8863e0e96]
---

# GAP1 - Confirm observes a registry

**Current:** Confirm reads a local destination directory. It cannot read what a registry serves, so nothing can independently verify a manual rc.0 on npmjs.

**Target:** Confirm reads the package document that a registry serves (`GET <registry>/<name>`) and compares the version, the integrity of the version and the dist-tag with the Pack receipt, as far as the registry exposes them. It only reads: it sends no request that changes the registry. The result follows the SHARES contract exactly as for a local destination: confirmed, or unconfirmed naming a wrong version, a wrong integrity and a wrong dist-tag separately, each an observed discrepancy. A registry that cannot be reached, answers with an error or serves something that is not a package document is unavailable evidence and UNKNOWN, never confirmed.

A declaration only: no status and no Case pointer.
