---
id: INT1
guid: 6c3af923-d953-4e08-98a7-a39a6b66d794
---

# The legacy Controls machinery retires, its knowledge stays

The new CONTROLS takes `packages/kaal-controls`. We keep one CONTROLS capability: the legacy Cases and enforcement are retired, while the requirements, rationale, architectural decisions and learnings stay readable in `packages/kaal-controls.old` and recoverable from one named snapshot.

**Verified by:** the snapshot recovers the exact tree, every knowledge file is retained unchanged, no machinery remains, and the workspace and lock no longer name the legacy package.