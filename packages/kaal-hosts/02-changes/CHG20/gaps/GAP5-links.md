---
id: GAP5
guid: 45dd31f9-552e-49b1-b082-2c59799bcf6c
targets: [d262c431-1be3-46c9-bd0c-42335c11dd64]
---

# GAP5 - HOSTS cannot create hard or symbolic links

**Current:** Callers call link and symlink (and junction on Windows) themselves.

**Target:** `makeLink(kind, target, path)` creates a hard link, a symbolic link, or a junction on Windows, and reports when the OS refuses. (OS6)

A declaration only: no status and no Case pointer.
