---
id: GAP2
guid: 9b6f3d2e-5a41-4c8e-b7d0-3e2a1f6c8b95
---

# GAP2 - placing the tarball's Skill would show each shipped Case twice

**Current (main):** nothing removes the compiled twins of Cases from the placed `skills/`, so a guid is found in two files and its Case is not observed.

**Target:** after placing `skills/`, the job removes the files that declare `verifies`, so each Case is observed once, from its source.

A declaration only: no status and no Case pointer.
