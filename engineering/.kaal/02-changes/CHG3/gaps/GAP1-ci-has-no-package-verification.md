---
id: GAP1
guid: 79b0e8df-0e5a-40ce-91c9-ec4df47624c4
---

# GAP1 - CI has no verification of a package's Cases

**Current (main):** No workflow runs `kaal-tests` on a package. The legacy `run Cases` job knows only the old Change layout, so the Cases of a capability in the new layout are not run in CI and the report is empty.

**Target:** A workflow named with the `KAAL tests` prefix runs `kaal-tests verify <package-dir>` for each package a pull request touches, and an empty or incomplete report is red.

A declaration only: no status and no Case pointer.
