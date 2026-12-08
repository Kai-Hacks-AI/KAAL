---
id: GAP6
guid: 3c39b557-1d49-4108-9708-2e19a09c6f6b
targets: [d262c431-1be3-46c9-bd0c-42335c11dd64]
---

# GAP6 - HOSTS cannot inspect a path without following links

**Current:** `pathKind` and `realPath` exist, but size and mode are not reported.

**Target:** `inspectPath(path)` returns `kind` (file, folder, link, other, absent), `size`, `mode` and `linkTarget` for the entry at `path` itself, never following a link, and `realPath`, the canonical path with every link resolved (null when absent or broken). See Amendment 1 of the PLAN. (OS9)

A declaration only: no status and no Case pointer.
