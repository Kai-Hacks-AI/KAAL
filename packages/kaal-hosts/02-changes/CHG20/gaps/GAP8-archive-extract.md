---
id: GAP8
guid: 0566dacd-346d-4628-b3d1-fd54f67e0d5b
targets: [d262c431-1be3-46c9-bd0c-42335c11dd64]
---

# GAP8 - HOSTS cannot extract a tarball safely in one pass

**Current:** Callers run `tar -xf` per file or per run.

**Target:** `extractArchive(file, folder)` extracts once into an empty folder: no entry lands outside it, links are refused, and the result names what was refused. (AR2)

A declaration only: no status and no Case pointer.
