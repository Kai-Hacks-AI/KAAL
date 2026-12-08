---
id: GAP2
guid: 9b6f3d2e-5a41-4c8e-b7d0-3e2a1f6c8b95
---

# GAP2 - the guides workflow alters the artifact it places

**Current (main of the collector):** the workflow places `skills/` beside the package sources and deletes the compiled twins of Cases from it, so the placed Skill is not the artifact Pack verified.

**Target:** the workflow places the verified tarball as it is, under the package's `dist`, and deletes, renames or edits nothing.

A declaration only: no status and no Case pointer.
