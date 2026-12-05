---
id: INT1
guid: 6c3af923-d953-4e08-98a7-a39a6b66d794
---

# The legacy Controls step aside without being lost

The new CONTROLS takes `packages/kaal-controls`. The legacy content moves to `packages/kaal-controls.old`, what that breaks and nobody needs is retired, and everything stays recoverable from one named snapshot.

**Verified by:** the snapshot recovers the exact legacy tree, the new package folder holds no legacy content, and the Cases that still run are GREEN.
