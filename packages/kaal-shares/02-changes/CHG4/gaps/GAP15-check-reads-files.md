---
id: GAP15
guid: c4ddf3b7-464e-49b7-8eba-6e345ba627b3
targets: [98dd2493-e322-4c48-a983-c508a38a365a]
---

# GAP15 - `check` reads a file through `node:fs`

**Targets:** REQ14

**Current (main):** `kaal-shares check <result.json>` reads the named file with `node:fs`. That is file handling inside SHARES, which Kai assigned to HOSTS alone (the library itself is already pure).

**Target:** `check` reads one result from standard input, a file argument is wrong usage, and no file-system, path, OS or process-spawning module is imported, as REQ14 states.
